import { IsOptional } from "class-validator";

export class SearchTaskDto {
    @IsOptional()
    search?: string;

    @IsOptional()
    page?: number = 1;

    @IsOptional()
    limit?: number = 10;
}
