import { NestFactory } from '@nestjs/core';
import { AppModule } from './src/app.module';
import { DataSource } from 'typeorm';

async function clearTables() {
  const app = await NestFactory.create(AppModule);
  const dataSource = app.get(DataSource);
  
  console.log('Clearing dataset_column table...');
  await dataSource.query('DELETE FROM dataset_column');
  
  console.log('Clearing dataset table...');  
  await dataSource.query('DELETE FROM dataset');
  
  console.log('Clearing portal table...');
  await dataSource.query('DELETE FROM portal');
  
  console.log('Successfully cleared all tables');
  await app.close();
}

clearTables().catch(console.error);
