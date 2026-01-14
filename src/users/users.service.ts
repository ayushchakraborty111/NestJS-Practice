import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from './user.schema';
import { Model } from 'mongoose';

@Injectable()
export class UsersService {
    constructor(
        @InjectModel(User.name) private userModel: Model<UserDocument>,
    ) { }

    create(user: Partial<User>){
        return this.userModel.create(user);
    }

    findByEmail(email: string){
        return this.userModel.findOne({ email })
    }

    findById(id: string){
        return this.userModel.findById(id);
    }

    update(id: string, updateData: any){
        return this.userModel.findByIdAndUpdate(id, {
            $set: updateData
        }, { new: true });
    }
}
