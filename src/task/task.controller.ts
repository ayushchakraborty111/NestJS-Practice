import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { TaskService } from './task.service';
import { CreateTaskDto } from './create-task.dto';
import { UpdateTaskDto } from './update-task.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { SearchTaskDto } from './search-task';
import { Task, TaskDocument } from './task.schema';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';

@Controller('task')
export class TaskController {
    constructor(private readonly taskService: TaskService,
        @InjectModel(Task.name) private taskModel: Model<TaskDocument>
    ) { }

    @UseGuards(JwtAuthGuard)
    @Post()
    create(@Body() dto: CreateTaskDto) {
        return this.taskService.create(dto);
    }

    @Get()
    async findAll(page = 1, limit = 10) {
        const skip = (page - 1) * limit;

        const [data, total] = await Promise.all([
            this.taskModel.find().skip(skip).limit(limit),
            this.taskModel.countDocuments(),
        ]);

        return {
            total,
            page,
            limit,
            data,
        };
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.taskService.findOne(id);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() dto: UpdateTaskDto) {
        return this.taskService.update(id, dto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.taskService.remove(id);
    }

    @Get('search')
    search(@Query() query: SearchTaskDto) {
        return this.taskService.searchTasks(
            query.search || '',
            query.page,
            query.limit,
        );
    }
}
