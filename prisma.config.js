// Creado para que la CLI de Prisma (db pull, migrate) sepa dónde buscar la base de datos
// Usa require para importar variables de entorno si no estás usando ES Modules
require('dotenv').config();

module.exports = {
  // Aquí se especifica la URL para los comandos de la CLI
  url: process.env.DATABASE_URL,
};