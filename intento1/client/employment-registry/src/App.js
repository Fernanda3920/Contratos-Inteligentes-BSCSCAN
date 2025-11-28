/*global web3*/

import React, { useEffect, useState } from 'react';
import Web3 from 'web3';
import Restricted from './botonConectar';
import axios from 'axios';
import EmployeeData from './EmployeeData';


function App() {
    /* Estados para el manejo de errores y de transacciones */
    const [error, setError] = useState(null);
    const [transactions, setTransactions] = useState([]);

   
    useEffect(() => {
        /*Función que se ejecuta al montar el componente para inicializar Web3 */
        async function init() {
            // Verificar si hay proveedores Ethereum disponibles (MetaMask, etc.)
            if (window.ethereum) {
                window.web3 = new Web3(window.ethereum);
                try {
                    await window.ethereum.request({ method: 'eth_requestAccounts' });
                } catch (error) {
                    console.error('User denied account access:', error);
                }
            } else if (window.web3) {
                // Fallback para navegadores con Web3 inyectado
                window.web3 = new Web3(web3.currentProvider);
            } else {
                /*Sin extensión de Ethereum */
                console.log('Non-Ethereum browser detected. You should consider trying MetaMask!');
            }
          
            // Dirección del contrato inteligente desde variables de entorno
            const contractAddress = process.env.REACT_APP_CONTRACT_ADDRESS || ''; // Replace with your contract address
            /*ABI del contrato - define la función updateEmployment */
            const contractABI = [
                {
                    "inputs": [
                        {
                            "internalType": "string",
                            "name": "_employeeName",
                            "type": "string"
                        },
                        {
                            "internalType": "uint256",
                            "name": "_startDate",
                            "type": "uint256"
                        },
                        {
                            "internalType": "string",
                            "name": "_jobDescription",
                            "type": "string"
                        },
                        {
                            "internalType": "uint256",
                            "name": "_salary",
                            "type": "uint256"
                        },
                        {
                            "internalType": "uint256",
                            "name": "_hoursWorked",
                            "type": "uint256"
                        }
                    ],
                    "name": "updateEmployment",
                    "outputs": [],
                    "stateMutability": "nonpayable",
                    "type": "function"
                }
            ];
            const contract = new window.web3.eth.Contract(contractABI, contractAddress);

            // Función que se ejecuta cuando el usuario hace click en "Actualizar Empleo"
            async function updateEmployment() {
                /*Obtener datos del formulario */
                const employeeName = document.getElementById('employeeName').value;
                // Convertir la fecha a timestamp Unix (en segundos)
                const startDate = new Date(document.getElementById('startDate').value).getTime() / 1000;
                const jobDescription = document.getElementById('jobDescription').value;
                const salary = document.getElementById('salary').value;
                const hoursWorked = document.getElementById('hoursWorked').value;

                try {
                    // Solicitar las cuentas del usuario antes de enviar la transacción
                    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
                    // Enviar transacción al contrato inteligente
                    const result = await contract.methods.updateEmployment(employeeName, startDate, jobDescription, salary, hoursWorked).send({ from: accounts[0] });
                    console.log('Transaction successful:', result);
                    setError(null); 
                    /*Obtener y mostrar los detalles de la transacción */
                    getTransactionDetails(result.transactionHash);
                } catch (error) {
                    console.error('Transaction failed:', error);
                    setError(error.message); // Display error message
                }
            }

            document.getElementById('updateButton').addEventListener('click', updateEmployment);
        }

        init();
    }, []);

    /*Función para obtener los detalles de la transacción desde BscScan API */
    async function getTransactionDetails(txHash) {
        try {
            // Primer request: obtener el estado de la transacción
            const response = await axios.get('https://api.bscscan.com/api', {
                params: {
                    module: 'transaction',
                    action: 'gettxreceiptstatus',
                    txhash: txHash,
                    apikey: process.env.REACT_APP_BSCSCAN_API_KEY || '' // API key desde variables de entorno
                }
            });
            /*Estado de la transacción (1 = éxito, 0 = fallo) */
            const transactionStatus = response.data.result.status;

            // Segundo request: obtener el recibo completo de la transacción
            const txReceiptResponse = await axios.get('https://api.bscscan.com/api', {
                params: {
                    module: 'proxy',
                    action: 'eth_getTransactionReceipt',
                    txhash: txHash,
                    apikey: process.env.REACT_APP_BSCSCAN_API_KEY || '' // API key desde variables de entorno
                }
            });

            // Guardar los detalles de la transacción en el estado
            setTransactions([...transactions, {
                transactionHash: txHash,
                status: transactionStatus,
                ...txReceiptResponse.data.result
            }]);
        } catch (error) {
            console.error('Error fetching transaction details:', error);
            setError(error.message);
        }
    }
    return (
        <div>
            {/*Formulario para registrar datos del empleado */}
            <h1>Registro de Empleo</h1>
            <Restricted></Restricted>
            {error && <p style={{ color: 'red' }}>{error}</p>}
            
            {/* Campo para nombre del empleado */}
            <label htmlFor="employeeName">Nombre del Empleado:</label>
            <input type="text" id="employeeName" name="employeeName"/><br/><br/>
            
            {/* Campo para fecha de inicio */}
            <label htmlFor="startDate">Fecha de Inicio:</label>
            <input type="date" id="startDate" name="startDate"/><br/><br/>
            
            {/* Campo para descripción del trabajo */}
            <label htmlFor="jobDescription">Descripción del Trabajo:</label>
            <input type="text" id="jobDescription" name="jobDescription"/><br/><br/>
            
            {/* Campo para salario */}
            <label htmlFor="salary">Salario:</label>
            <input type="text" id="salary" name="salary"/><br/><br/>
            
            {/* Campo para horas trabajadas */}
            <label htmlFor="hoursWorked">Horas Trabajadas:</label>
            <input type="text" id="hoursWorked" name="hoursWorked"/><br/><br/>
            
            {/* Botón para enviar la transacción */}
            <button id="updateButton">Actualizar Empleo</button>
            
            {/* Componente para recuperar datos del empleado */}
            <EmployeeData></EmployeeData>
            
            {/* Sección para mostrar historial de transacciones */}
            <h2>Transacciones</h2>
            <div>
                {transactions.length > 0 ? (
                    transactions.map((tx, index) => (
                        <div key={index}>
                            <p><strong>Hash de Transacción:</strong> {tx.transactionHash}</p>
                            {tx.status !== undefined && <p><strong>Estado:</strong> {tx.status === 1 ? "Éxito" : "Fallido"}</p>}
                            {tx.blockNumber !== undefined && <p><strong>Número de Bloque:</strong> {tx.blockNumber.toString()}</p>}
                            {tx.gasUsed !== undefined && <p><strong>Gas Utilizado:</strong> {tx.gasUsed.toString()}</p>}
                            {tx.cumulativeGasUsed !== undefined && <p><strong>Gas Acumulado Utilizado:</strong> {tx.cumulativeGasUsed.toString()}</p>}
                        </div>
                    ))
                ) : (
                    <p>No se encontraron transacciones.</p>
                )}
            </div>
        </div>
    );
}    
export default App;