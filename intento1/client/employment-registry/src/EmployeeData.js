import React, { useState } from 'react';
import { ethers } from 'ethers';
const { JsonRpcProvider } = ethers;

const EmployeeData = () => {
    /*Estados para almacenar el hash, datos del empleado y errores */
    const [transactionHash, setTransactionHash] = useState(''); // Hash de transacción ingresado por el usuario
    const [employeeData, setEmployeeData] = useState(null); // Datos del empleado obtenidos del contrato
    const [error, setError] = useState(null); // Mensajes de error

    /*Función para obtener los datos del empleado desde el contrato usando su hash de transacción */
    const getEmployeeData = async (txHash) => {
        try {
            // Conectar al proveedor de RPC de BSC Testnet
            const provider = new JsonRpcProvider("https://data-seed-prebsc-1-s1.binance.org:8545");
            // Obtener la transacción usando el hash
            const tx = await provider.getTransaction(txHash);
            if (!tx) {
                throw new Error('Transacción no encontrada');
            }
            // La dirección del empleado es la que envió la transacción
            const employeeAddress = tx.from;
            // Dirección del contrato inteligente desde variables de entorno
            const contractAddress = process.env.REACT_APP_CONTRACT_ADDRESS || ''; // Dirección del contrato
            // ABI simplificado solo con la función getEmployment
            const abi = [
                "function getEmployment(address _employeeAddress) view returns (string memory employeeName, uint256 startDate, string memory jobDescription, uint256 salary, uint256 hoursWorked)"
            ];

            // Crear instancia del contrato
            const contract = new ethers.Contract(contractAddress, abi, provider);

            // Llamar a la función getEmployment para obtener los datos
            const data = await contract.getEmployment(employeeAddress);
            /*Formatear los datos para presentarlos al usuario */
            setEmployeeData({
                employeeName: data.employeeName,
                // Convertir timestamp Unix a fecha legible
                startDate: new Date(Number(data.startDate) * 1000).toLocaleString(),
                jobDescription: data.jobDescription,
                salary: data.salary.toString(),
                hoursWorked: data.hoursWorked.toString()
            });
            /*Limpiar cualquier error anterior */
            setError(null);
        } catch (error) {
            console.error("Error al recuperar los datos del empleado:", error);
            setError("No se pudieron recuperar los datos del empleado.");
            setEmployeeData(null);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        getEmployeeData(transactionHash);
    };

    /*Renderiza la interfaz para buscar y mostrar datos del empleado */
    return (
        <div>
            <h1>Recuperar Datos del Empleado</h1>
            {/* Formulario para ingresar el hash de la transacción */}
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Hash de la transacción"
                    value={transactionHash}
                    onChange={(e) => setTransactionHash(e.target.value)}
                />
                <button type="submit">Obtener Datos</button>
            </form>
            {/* Mostrar error si ocurre */}
            {error && <p style={{ color: 'red' }}>{error}</p>}
            {/* Mostrar los datos del empleado si se obtuvieron correctamente */}
            {employeeData && (
                <div>
                    <p><strong>Nombre:</strong> {employeeData.employeeName}</p>
                    <p><strong>Fecha de inicio:</strong> {employeeData.startDate}</p>
                    <p><strong>Descripción del trabajo:</strong> {employeeData.jobDescription}</p>
                    <p><strong>Salario:</strong> {employeeData.salary}</p>
                    <p><strong>Horas trabajadas:</strong> {employeeData.hoursWorked}</p>
                </div>
            )}
        </div>
    );
};

export default EmployeeData;
