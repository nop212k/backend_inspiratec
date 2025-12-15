// src/licenses/dto/process-license.dto.ts
import { IsNotEmpty, IsNumberString, IsString } from 'class-validator';

export class ProcessLicenseDto {
    @IsNotEmpty()
    @IsNumberString() // Ya que BigInt puede venir como string del body
    requestId: string;

    @IsNotEmpty()
    @IsNumberString()
    userId: string; // ID del usuario que procesa (debería venir de un Guard)
}