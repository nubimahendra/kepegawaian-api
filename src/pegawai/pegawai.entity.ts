import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('pegawai_aktif')
export class Pegawai {
  @PrimaryColumn({ name: 'NIP' })
  nip: string;

  @Column({ name: 'NAMA PEGAWAI' })
  nama: string;

  @Column({ name: 'STATUS_PEGAWAI' })
  statusPegawai: string;

  @Column({ name: 'GOL' })
  golongan: string;

  @Column({ name: 'JABATAN' })
  jabatan: string;

  @Column({ name: 'JENIS' })
  jenis: string;

  @Column({ name: 'TEMPAT, TGL LAHIR' })
  tempatTglLahir: string;

  // Foto not in DB, but we want it in model for frontend consistency if possible, 
  // or we just handle it in service/frontend.
  // Since it's not in DB, we shouldn't map it as a Column unless we want it to error, 
  // or we make it partial/virtual. TypeORM doesn't support @Column for non-existent columns nicely without ignore.
  // Better to just not have it here and add it in the service response DTO.
}
