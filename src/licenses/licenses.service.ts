// src/licenses/licenses.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service'; // ASEGÚRATE DE QUE LA RUTA A TU PRISMA SERVICE SEA CORRECTA
import * as crypto from 'crypto';

@Injectable()
export class LicensesService {
    constructor(private prisma: PrismaService) { }

    /**
     * Genera un token aleatorio seguro para la licencia (128 caracteres)
     */
    private generateLicenseToken(): string {
        return crypto.randomBytes(64).toString('hex').substring(0, 128);
    }

    /**
     * Procesa la solicitud de licencia: genera la licencia y marca la solicitud como procesada.
     */
    async processLicenseRequest(requestId: bigint, userId: bigint) {
        // 1. Obtener y validar la solicitud
        const request = await this.prisma.license_requests.findUnique({
            where: { id: requestId },
        });

        if (!request) {
            throw new NotFoundException(`Solicitud de licencia con ID ${requestId} no encontrada.`);
        }

        if (request.processed) {
            throw new Error('Esta solicitud ya ha sido procesada.');
        }

        // 2. Definir fechas y token (Licencia válida por 365 días)
        const startDate = new Date();
        const endDate = new Date();
        endDate.setDate(startDate.getDate() + 365);
        const days = 365;

        const token = this.generateLicenseToken();

        // 3. Crear la licencia y actualizar la solicitud en una transacción
        // Usamos una transacción para asegurar que ambos pasos se completen o ninguno lo haga.
        return this.prisma.$transaction(async (tx) => {
            // a) Crear la Licencia
            const newLicense = await tx.licenses.create({
                data: {
                    token: token,
                    client_id: request.client_id,
                    service_id: request.service_id,
                    issued_by: userId,
                    start_date: startDate,
                    end_date: endDate,
                    days: days,
                    status: 'active', // Estado inicial
                    metadata: request.payload_json,
                },
            });

            // b) Marcar la solicitud como procesada
            await tx.license_requests.update({
                where: { id: requestId },
                data: {
                    processed: true,
                    processed_at: new Date(),
                    processed_by: userId,
                },
            });

            return newLicense;
        });
    }
}