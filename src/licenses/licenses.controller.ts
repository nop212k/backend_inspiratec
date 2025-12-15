// src/licenses/licenses.controller.ts
import { Controller, Post, Body } from '@nestjs/common';
import { LicensesService } from './licenses.service';
import { ProcessLicenseDto } from './dto/process-license.dto';

@Controller('licenses')
export class LicensesController {
    constructor(private readonly licensesService: LicensesService) { }

    @Post('process-request')
    async processRequest(@Body() processDto: ProcessLicenseDto) {
        // Convertir strings a BigInt para el servicio
        const requestId = BigInt(processDto.requestId);
        const userId = BigInt(processDto.userId);

        const license = await this.licensesService.processLicenseRequest(
            requestId,
            userId,
        );

        return {
            message: 'Licencia creada y solicitud procesada con éxito.',
            license: license,
        };
    }

    // Aquí podrías añadir un GET para verificar el estado de una licencia por token, etc.
}