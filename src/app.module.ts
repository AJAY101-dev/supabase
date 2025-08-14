import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SupabaseService } from './supabase/supabase.service';
import { ProductModule } from './products/products.module';
import { AppController } from './app.controller';
import { SupabaseController } from './supabase/supabase.controller';


@Module({
  controllers:[AppController , SupabaseController],
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ProductModule,
  ],
  providers: [SupabaseService],
})
export class AppModule {}
