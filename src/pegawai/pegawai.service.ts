import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as ExcelJS from 'exceljs';
import * as PDFDocument from 'pdfkit';
import { Pegawai } from './pegawai.entity';

@Injectable()
export class PegawaiService {
    constructor(
        @InjectRepository(Pegawai)
        private pegawaiRepository: Repository<Pegawai>,
    ) { }

    async findAll(): Promise<Pegawai[]> {
        return this.pegawaiRepository.find();
    }

    async getDashboardStats(filterStatus?: string) {
        // SUMMARY is GLOBAL (unfiltered)
        const total = await this.pegawaiRepository.count();
        const pns = await this.pegawaiRepository.count({ where: { statusPegawai: 'PNS' } });
        const pppk = await this.pegawaiRepository.count({ where: { statusPegawai: 'PPPK' } });

        // Base Query Builder for filtered stats
        const createFilteredBuilder = () => {
            const qb = this.pegawaiRepository.createQueryBuilder('pegawai');
            if (filterStatus) {
                qb.where('pegawai.statusPegawai = :status', { status: filterStatus });
            }
            return qb;
        };

        // Group by Golongan
        const golonganRaw = await createFilteredBuilder()
            .select('pegawai.golongan', 'golongan')
            .addSelect('COUNT(pegawai.nip)', 'count')
            .groupBy('pegawai.golongan')
            .getRawMany();

        // Sort Golongan to look nice then map to label with count
        const golonganStats = golonganRaw
            .filter(g => g.golongan)
            .map(g => ({ labelRaw: g.golongan, value: +g.count }))
            .sort((a, b) => b.labelRaw.localeCompare(a.labelRaw))
            .map(g => ({ label: `${g.labelRaw} : ${g.value}`, value: g.value }));

        // Group by JENIS (formerly Jabatan) with Custom Categories
        const jenisRaw = await createFilteredBuilder()
            .select('pegawai.jenis', 'jenis')
            .addSelect('COUNT(pegawai.nip)', 'count')
            .groupBy('pegawai.jenis')
            .getRawMany();

        const jenisCategories = {
            'JFT (Kesehatan)': 0,
            'JFT (Pendidikan)': 0,
            'JFT Lainnya': 0,
            'JFU': 0,
            'Struktural': 0
        };

        jenisRaw.forEach(j => {
            const jenisName = (j.jenis || '').toLowerCase();
            const count = +j.count;

            if (jenisName.includes('kesehatan')) {
                jenisCategories['JFT (Kesehatan)'] += count;
            } else if (jenisName.includes('pendidikan') || jenisName.includes('guru') || jenisName.includes('sekolah')) {
                jenisCategories['JFT (Pendidikan)'] += count;
            } else if (jenisName.includes('struktural') || jenisName.includes('kepala')) {
                jenisCategories['Struktural'] += count;
            } else if (jenisName.includes('pelaksana') || jenisName.includes('jfu') || jenisName.includes('fungsional umum')) {
                jenisCategories['JFU'] += count;
            } else {
                jenisCategories['JFT Lainnya'] += count;
            }
        });

        const jenisStats = Object.entries(jenisCategories).map(([key, value]) => ({
            label: `${key} : ${value}`,
            value: value
        }));

        // Group by Age/Generation & Find Featured Employee
        const findOptions: any = { select: ['nip', 'nama', 'jabatan', 'golongan', 'tempatTglLahir'] };
        if (filterStatus) {
            findOptions.where = { statusPegawai: filterStatus };
        }
        const allPegawai = await this.pegawaiRepository.find(findOptions);

        const generationStats = {
            'Gen Z': 0,
            'Gen Y (Millennial)': 0,
            'Gen X': 0,
            'Baby Boomer': 0,
            'Other': 0
        };

        const today = new Date();
        let featuredEmployee: Pegawai | null = null;
        const birthdayEmployees: Pegawai[] = [];

        // Helper to extract date from "CITY, DD-MM-YYYY"
        const extractDate = (str: string) => {
            if (!str) return null;
            const parts = str.trim().split(',');
            const datePart = parts[parts.length - 1].trim(); // "30-09-1965"
            const [day, month, year] = datePart.split('-').map(Number);
            if (!day || !month || !year) return null;
            return { day, month, year, full: new Date(year, month - 1, day) };
        };

        allPegawai.forEach(p => {
            const dateInfo = extractDate(p.tempatTglLahir);
            if (dateInfo) {
                // Stats
                const birthYear = dateInfo.year;
                if (birthYear >= 1997 && birthYear <= 2012) generationStats['Gen Z']++;
                else if (birthYear >= 1981 && birthYear <= 1996) generationStats['Gen Y (Millennial)']++;
                else if (birthYear >= 1965 && birthYear <= 1980) generationStats['Gen X']++;
                else if (birthYear >= 1946 && birthYear <= 1964) generationStats['Baby Boomer']++;
                else generationStats['Other']++;

                // Birthday Check
                if (dateInfo.day === today.getDate() && dateInfo.month === (today.getMonth() + 1)) {
                    birthdayEmployees.push(p);
                }
            } else {
                generationStats['Other']++;
            }
        });

        // Select Featured Employee
        if (birthdayEmployees.length > 0) {
            // Pick random if multiple
            featuredEmployee = birthdayEmployees[Math.floor(Math.random() * birthdayEmployees.length)];
            (featuredEmployee as any).isBirthday = true;
        } else {
            // Fallback: Highest Rank (Golongan DESC)
            const sortedByRank = [...allPegawai].sort((a, b) => {
                if (!a.golongan) return 1;
                if (!b.golongan) return -1;
                return b.golongan.localeCompare(a.golongan); // Simple string sort for now
            });

            if (sortedByRank.length > 0) {
                featuredEmployee = sortedByRank[0];
                (featuredEmployee as any).isBirthday = false;
            }
        }

        return {
            summary: { total, pns, pppk },
            golongan: golonganStats,
            jenis: jenisStats,
            generations: Object.entries(generationStats).map(([key, value]) => ({ label: `${key} : ${value}`, value })),
            featuredEmployee
        };
    }

    async exportExcel(): Promise<Buffer> {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Pegawai');

        worksheet.columns = [
            { header: 'NIP', key: 'nip', width: 25 },
            { header: 'NAMA PEGAWAI', key: 'nama', width: 30 },
            { header: 'TEMPAT, TGL LAHIR', key: 'tempatTglLahir', width: 30 },
            { header: 'GOL', key: 'golongan', width: 10 },
            { header: 'JABATAN', key: 'jabatan', width: 30 },
            { header: 'JENIS', key: 'jenis', width: 30 },
            { header: 'STATUS_PEGAWAI', key: 'statusPegawai', width: 15 },
        ];

        const pegawai = await this.pegawaiRepository.find();

        pegawai.forEach(p => {
            worksheet.addRow({
                nip: p.nip,
                nama: p.nama,
                tempatTglLahir: p.tempatTglLahir,
                golongan: p.golongan,
                jabatan: p.jabatan,
                jenis: p.jenis,
                statusPegawai: p.statusPegawai
            });
        });

        worksheet.getRow(1).font = { bold: true };
        return await workbook.xlsx.writeBuffer() as unknown as Buffer;
    }

    async importExcel(fileBuffer: Buffer): Promise<any> {
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(fileBuffer as any);
        const worksheet = workbook.getWorksheet(1);

        if (!worksheet) return { success: false, message: 'No worksheet found' };

        const rowsAttributes: Partial<Pegawai>[] = [];
        worksheet.eachRow((row, rowNumber) => {
            if (rowNumber === 1) return;

            const nip = row.getCell(1).value?.toString();
            if (!nip) return;

            rowsAttributes.push({
                nip: nip,
                nama: row.getCell(2).value?.toString() || '',
                tempatTglLahir: row.getCell(3).value?.toString() || '',
                golongan: row.getCell(4).value?.toString() || '',
                jabatan: row.getCell(5).value?.toString() || '',
                jenis: row.getCell(6).value?.toString() || '',
                statusPegawai: row.getCell(7).value?.toString() || '',
            });
        });

        try {
            await this.pegawaiRepository.save(rowsAttributes);
            return { success: true, count: rowsAttributes.length };
        } catch (error) {
            console.error("Import error", error);
            throw error;
        }
    }

    async exportPdf(): Promise<Buffer> {
        return new Promise(async (resolve, reject) => {
            const doc = new PDFDocument({ margin: 30, size: 'A4', layout: 'landscape' });
            const buffers = [];

            doc.on('data', buffers.push.bind(buffers));
            doc.on('end', () => {
                resolve(Buffer.concat(buffers));
            });

            doc.fontSize(18).text('Laporan Data Pegawai', { align: 'center' });
            doc.moveDown();

            const headers = ['NIP', 'Nama', 'Gol', 'Jabatan', 'Jenis', 'Status'];
            const colWidths = [100, 150, 40, 150, 150, 60];
            let startX = 30;
            let startY = doc.y;

            doc.fontSize(10).font('Helvetica-Bold');

            let currentX = startX;
            headers.forEach((h, i) => {
                doc.text(h, currentX, startY, { width: colWidths[i], align: 'left' });
                currentX += colWidths[i];
            });

            doc.moveTo(startX, startY + 15).lineTo(startX + 650, startY + 15).stroke();
            doc.moveDown();
            startY += 20;

            doc.font('Helvetica');
            const pegawai = await this.pegawaiRepository.find();

            pegawai.forEach((p) => {
                if (startY > 500) {
                    doc.addPage({ layout: 'landscape', margin: 30 });
                    startY = 30;
                }

                currentX = startX;
                const texts = [
                    p.nip,
                    p.nama,
                    p.golongan,
                    p.jabatan ? p.jabatan.substring(0, 25) : '-',
                    p.jenis ? p.jenis.substring(0, 25) : '-',
                    p.statusPegawai
                ];

                texts.forEach((text, i) => {
                    doc.text(text || '-', currentX, startY, { width: colWidths[i], align: 'left' });
                    currentX += colWidths[i];
                });

                startY += 15;
            });

            doc.end();
        });
    }
}
