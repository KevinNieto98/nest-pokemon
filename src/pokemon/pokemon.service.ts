import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { Pokemon } from './entities/pokemon.entity';

import { CreatePokemonDto } from './dto/create-pokemon.dto';
import { UpdatePokemonDto } from './dto/update-pokemon.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class PokemonService {

  constructor(
    
    @InjectModel( Pokemon.name )
    private readonly pokemonModel: Model<Pokemon>,

  ) {}


  async create(createPokemonDto: CreatePokemonDto) {
    createPokemonDto.name = createPokemonDto.name.toLocaleLowerCase();

    try {
      const pokemon = await this.pokemonModel.create( createPokemonDto );
      return pokemon;
      
    } catch (error) {
      this.handleExceptions( error );
    }

  }



  findAll( paginationDto: PaginationDto ) {

    const { limit = 10, offset = 0 } = paginationDto;

    return this.pokemonModel.find()
      .limit( limit )
      .skip( offset )
      .sort({
        no: 1
      })
      .select('-__v');
      
  }

async findOne(term: string) {
    
    // Solo agrega el = null; al final
let pokemon: Pokemon | null = null;

    // 1. Por número (si el string se puede convertir a número)
    if ( !isNaN(+term) ) {
      // El +term convierte el string "25" en el número 25
      pokemon = await this.pokemonModel.findOne({ no: +term });
    }

    // 2. Por MongoID (si es un ID válido de MongoDB)
    if ( !pokemon && isValidObjectId( term ) ) {
      pokemon = await this.pokemonModel.findById( term );
    }

    // 3. Por Nombre
    if ( !pokemon ) {
      pokemon = await this.pokemonModel.findOne({ name: term.toLowerCase().trim() });
    }

    // Si después de los 3 intentos no hay nada, lanzamos el error
    if ( !pokemon ) 
      throw new NotFoundException(`Pokemon with id, name or no "${ term }" not found`);
    

    return pokemon;
  }

async update(term: string, updatePokemonDto: UpdatePokemonDto) {

  const pokemon = await this.findOne(term);

  if (updatePokemonDto.name) {
    updatePokemonDto.name = updatePokemonDto.name.toLowerCase();
  }

  try {
    // CAMBIO 1: Usar pokemon.id (o _id) en lugar de pokemon.no
    await this.pokemonModel.findByIdAndUpdate(pokemon._id, updatePokemonDto);

    // CAMBIO 2: Forzar el tipo en el return para que el spread no falle
    return { 
      ...(pokemon.toJSON() as unknown as object), 
      ...updatePokemonDto 
    };

  } catch (error) {
    this.handleExceptions(error);
  }
}
  async remove( id: string) {
    // const pokemon = await this.findOne( id );
    // await pokemon.deleteOne();
    // return { id };
    // const result = await this.pokemonModel.findByIdAndDelete( id );
    const { deletedCount } = await this.pokemonModel.deleteOne({ _id: id });
    if ( deletedCount === 0 )
      throw new BadRequestException(`Pokemon with id "${ id }" not found`);

    return {
    ok: true,
    message: `Pokemon con el id ${id} ha sido eliminado.`
  };;
  }


  private handleExceptions( error: any ) {
    if ( error.code === 11000 ) {
      throw new BadRequestException(`Pokemon exists in db ${ JSON.stringify( error.keyValue ) }`);
    }
    console.log(error);
    throw new InternalServerErrorException(`Can't create Pokemon - Check server logs`);
  }

}