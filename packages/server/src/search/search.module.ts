import { forwardRef, Module } from '@nestjs/common';
import { SearchService } from './search.service';
import { DatasetModule } from '../dataset/dataset.module';
import { ElasticsearchModule } from '@nestjs/elasticsearch';
import { ConfigModule } from '../config/config.module';
import { ConfigService } from '../config/config.service';
import { SearchController } from './search.controller';
import { Client } from '@elastic/elasticsearch';
import * as AWS from 'aws-sdk';
const { AmazonConnection, AmazonTransport } = require('aws-elasticsearch-connector');

@Module({
  imports: [
    ElasticsearchModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const username = configService.get('ELASTICSEARCH_USERNAME');
        const password = configService.get('ELASTICSEARCH_PASSWORD');
        const node = configService.get('ELASTICSEARCH_NODE');
        
        // Check if this is an AWS OpenSearch/Elasticsearch service
        const isAwsOpenSearch = node && node.includes('es.amazonaws.com');
        
        if (isAwsOpenSearch) {
          // Use AWS Signature V4 authentication for AWS OpenSearch/Elasticsearch
          // Configure AWS SDK with region - use EC2 instance role credentials
          AWS.config.update({ 
            region: 'us-east-1',
            // EC2 instance role credentials will be used automatically
          });
          
          // Create the AWS connection using aws-elasticsearch-connector v8.3.0
          return {
            node,
            Connection: AmazonConnection,
            Transport: AmazonTransport,
            // Add conservative timeout and retry settings
            maxRetries: 3,
            requestTimeout: 30000,
            pingTimeout: 3000,
          } as any; // Type assertion to bypass TypeScript issues
        } else {
          // Use basic auth for non-AWS Elasticsearch
          const authBlock = username && password ? { auth: { username, password } } : {};
          
          return {
            node,
            ...authBlock,
            // maxRetries: 10,
            // requestTimeout: 60,
            // pingTimeout: 1,
            // sniffOnStart: true,
          };
        }
      },
      inject: [ConfigService],
    }),
    ConfigModule,
    forwardRef(() => DatasetModule),
  ],
  controllers: [SearchController],
  providers: [SearchService],
  exports: [SearchService],
})
export class SearchModule {}
