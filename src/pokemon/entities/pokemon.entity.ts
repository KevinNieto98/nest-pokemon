import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose'; // 1. IMPORTAR Document

@Schema()
// 2. AGREGAR "extends Document"
export class Pokemon extends Document {

    // 3. ELIMINA el método toJSON() que tenías aquí. 
    // Al extender de Document, Mongoose ya te lo da automáticamente.

    @Prop({
        unique: true,
        index: true,
    })
    name!: string;

    @Prop({
        unique: true,
        index: true,
    })
    no!: number;

}

export const PokemonSchema = SchemaFactory.createForClass( Pokemon );