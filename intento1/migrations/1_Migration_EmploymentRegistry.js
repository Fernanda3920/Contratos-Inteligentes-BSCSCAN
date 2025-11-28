/*
 * Script de migración para desplegar el contrato EmploymentRegistry
 * Este archivo es ejecutado por Truffle durante el proceso de migración
 */

// Obtener la referencia del contrato EmploymentRegistry desde los artefactos compilados
const EmploymentRegistry = artifacts.require("EmploymentRegistry");

/*
 * Función de migración principal
 * @param deployer - Objeto de Truffle para manejar el despliegue de contratos
 */
module.exports = function(deployer) {
  // Desplegar el contrato EmploymentRegistry en la red configurada
  deployer.deploy(EmploymentRegistry);
};
