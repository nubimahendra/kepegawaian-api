import { Controller, Get, Post, Res, UploadedFile, UseInterceptors, Query } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { PegawaiService } from './pegawai.service';

@Controller('api/pegawai')
export class PegawaiController {
    constructor(private readonly pegawaiService: PegawaiService) { }

    @Get('dashboard-stats')
    async getDashboardStats(@Query('status') status?: string) {
        return this.pegawaiService.getDashboardStats(status);
    }

    @Get()
    async findAll() {
        return this.pegawaiService.findAll();
    }

    @Get('export-excel')
    async exportExcel(@Res() res: Response) {
        const buffer = await this.pegawaiService.exportExcel();
        res.set({
            'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition': 'attachment; filename=pegawai.xlsx',
            'Content-Length': buffer.length,
        });
        res.end(buffer);
    }

    @Get('export-pdf')
    async exportPdf(@Res() res: Response) {
        const buffer = await this.pegawaiService.exportPdf();
        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': 'attachment; filename=pegawai.pdf',
            'Content-Length': buffer.length,
        });
        res.end(buffer);
    }

    @Post('import')
    @UseInterceptors(FileInterceptor('file'))
    async import(@UploadedFile() file: any) { // Typings for multer file often 'Express.Multer.File' require extra setup, 'any' is safe for quick setup
        if (!file) return { success: false, message: 'No file uploaded' };
        return this.pegawaiService.importExcel(file.buffer);
    }
}
