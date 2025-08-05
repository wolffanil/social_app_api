import {
  Controller,
  Post,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { CloudinaryService } from './cloudinary.service';

@Controller('cloudinary')
export class CloudinaryController {
  constructor(private readonly cloudinaryService: CloudinaryService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadImage(@UploadedFile() file: Express.Multer.File) {
    const r = await this.cloudinaryService.uploadFile(file);

    return {
      message: 'success',
      data: {
        public_id: r.public_id,
        url: r.secure_url,
        version: r.version,
        display_name: r.secure_url.split('/').pop().split('.')[0],
        format: r.format,
        resource_type: r.resource_type,
      },
    };
  }

  @Post('upload-multiple')
  @UseInterceptors(FilesInterceptor('files'))
  async uploadMultipleFile(@UploadedFiles() files: Express.Multer.File[]) {
    const res = await this.cloudinaryService.uploadMultipleFiles(files);

    return {
      message: 'success',
      data: res.map((r) => {
        return {
          public_id: r.public_id,
          url: r.secure_url,
          version: r.version,
          display_name: r.secure_url.split('/').pop().split('.')[0],
          format: r.format,
          resource_type: r.resource_type,
        };
      }),
    };
  }
}
