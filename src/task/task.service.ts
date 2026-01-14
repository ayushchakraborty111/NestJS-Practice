import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Task, TaskDocument } from './task.schema';
import { Model } from 'mongoose';
import { CreateTaskDto } from './create-task.dto';
import { UpdateTaskDto } from './update-task.dto';
import { ElasticsearchService } from '@nestjs/elasticsearch';

@Injectable()
export class TaskService {
    constructor(
        @InjectModel(Task.name) private taskModel: Model<TaskDocument>,
        private readonly elasticsearchService: ElasticsearchService,
    ) { }

    async create(dto: CreateTaskDto) {
        const task = await this.taskModel.create(dto);
        await this.elasticsearchService.index({
            index: 'tasks',
            id: task._id.toString(),
            document: {
                title: task.title,
                description: task.description,
                status: task.status,
            },
        });
        return task;
    }

    findAll(){
        return this.taskModel.find();
    }

    async findOne(id: string){
        const task = await this.taskModel.findById(id);
        if(!task) throw new NotFoundException('Task not found');
        return task;
    }

    update(id: string, dto: UpdateTaskDto){
        return this.taskModel.findByIdAndUpdate(id, dto, { new: true });
    }

    remove(id: string) {
        return this.taskModel.findByIdAndDelete(id);
    }

    async searchTasks(query: string, page = 1, limit = 10) {
        const from = (page - 1) * limit;

        const result = await this.elasticsearchService.search({
            index: 'tasks',
            from,
            size: limit,
            query: {
                multi_match: {
                    query,
                    fields: ['title', 'description'],
                },
            },
        });

        return {
            total: result.hits.total,
            data: result.hits.hits.map((hit: any) => ({
                id: hit._id,
                ...hit._source,
            })),
            page,
            limit,
        };
    }
}