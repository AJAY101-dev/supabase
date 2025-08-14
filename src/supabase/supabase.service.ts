import { Injectable, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  private supabase: SupabaseClient;

  constructor() {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new InternalServerErrorException('Supabase credentials are missing in environment variables.');
    }

    this.supabase = createClient(supabaseUrl, supabaseKey);
  }

  getClient(): SupabaseClient {
    return this.supabase;
  }

  async createCustomTable(tableName: string, columns: any[]) {
    console.log("inside the table 2")
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(tableName)) {
      throw new BadRequestException('Invalid table name.');
    }
    if (!Array.isArray(columns) || columns.length === 0) {
      throw new BadRequestException('Columns must be a non-empty array.');
    }
    console.log("inside the table 3")

    const columnDefs = columns.map((col) => {
      if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(col.name)) {
        throw new BadRequestException(`Invalid column name: ${col.name}`);
      }
      if (!col.type) {
        throw new BadRequestException(`Missing type for column: ${col.name}`);
      }
    console.log("inside the table 4")

      let def = `"${col.name}" ${col.type}`;
      if (col.primary) def += ' PRIMARY KEY';
      if (col.notNull) def += ' NOT NULL';
      if (col.unique) def += ' UNIQUE';
      if (col.default) def += ` DEFAULT ${col.default}`;
      if (col.check) def += ` CHECK (${col.check})`;
      if (col.foreign && col.foreign.references) {
        def += ` REFERENCES ${col.foreign.references}`;
        if (col.foreign.onDelete) def += ` ON DELETE ${col.foreign.onDelete}`;
        if (col.foreign.onUpdate) def += ` ON UPDATE ${col.foreign.onUpdate}`;
      }
      return def;
    });
    console.log("inside the table 5")

    const sql = `CREATE TABLE IF NOT EXISTS "${tableName}" (${columnDefs.join(', ')});`;
    console.log("inside the table 6")

    const { error } = await this.supabase.rpc('execute_sql', { sql_code: sql });
    console.log("inside the table 7")

    if (error) {
          console.log("inside the table 8")

      throw new BadRequestException(`Supabase error: ${error.message}`);
    }
    console.log("inside the table 9")

    return { message: `Table '${tableName}' created successfully.` };
  }
}
