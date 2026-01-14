import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Task, TaskDocument } from './task.schema';
import { Model } from 'mongoose';
import { CreateTaskDto } from './create-task.dto';
import { UpdateTaskDto } from './update-task.dto';

@Injectable()
export class TaskService {
    constructor(
        @InjectModel(Task.name) private taskModel: Model<TaskDocument>,
    ) { }

    create(dto: CreateTaskDto){
        return this.taskModel.create(dto);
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

}