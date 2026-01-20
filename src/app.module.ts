import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PegawaiModule } from './pegawai/pegawai.module';
import { Pegawai } from './pegawai/pegawai.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      username: 'root',
      password: '',
      database: 'master_pegawai',
      entities: [Pegawai],
      synchronize: false, // Don't auto-create schema as it's an existing DB
    }),
    PegawaiModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
