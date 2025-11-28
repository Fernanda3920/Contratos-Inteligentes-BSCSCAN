/*Componente para la interacción del botón de conectar wallet */
import React, { Component } from 'react';

export default class Restricted extends Component {
    /*Se pasan los props (el autor, cuenta, otros datos importantes) */
    constructor(props) {
        super(props);
        this.state = {
            quote: undefined, // Cita aleatoria del servidor
            author: undefined, // Autor de la cita
            eth_connected: false, // Estado de conexión a Ethereum
            account: null // Dirección de la cuenta conectada
        };
        this.connectWallet = this.connectWallet.bind(this);
    }

    /*Se ejecuta al montar el componente */
    componentDidMount() {
        this.fetchQuote();
    }

    /*Función asincrónica para obtener una cita aleatoria del servidor proxy */
    async fetchQuote() {
        try {
            const res = await fetch('/api/random.json'); // Fetch a la API proxy configurada
            const text = await res.text();
            console.log('Response text:', text); // Log para debugging
            // Verificar que la respuesta sea JSON válido
            if (res.headers.get('content-type') && res.headers.get('content-type').includes('application/json')) {
                const data = JSON.parse(text);
                // Si la respuesta contiene una cita, actualizar el estado
                if (data && 'quote' in data) {
                    this.setState({
                        quote: data.quote,
                        author: data.author
                    });
                }
            } else {
                console.error('Received non-JSON response:', text);
            }
        } catch (error) {
            console.error('Error fetching the quote:', error);
        }
    }

    /*Función asincrónica para conectar la wallet del usuario usando MetaMask */
    async connectWallet() {
        // Verificar si MetaMask está instalado (window.ethereum es inyectado por MetaMask)
        if (window.ethereum) {
            try {
                // Solicitar acceso a las cuentas del usuario
                const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
                // Si hay cuentas disponibles, guardar la primera en el estado
                if (accounts.length > 0) {
                    this.setState({ eth_connected: true, account: accounts[0] });
                }
            } catch (error) {
                console.error('User rejected the request.');
            }
        } else {
            console.error('MetaMask is not installed.');
        }
    }

    /*Renderiza la interfaz visual del componente */
    render() {
        return (
            <div className="page-wrapper">
                <div className="page-content">
                    <div className="nothing-to-show d-flex align-items-center justify-content-center">
                        <div className="card shadow-none bg-transparent">
                            <div className="card-body text-center">
                                {/* Mostrar la cita y su autor */}
                                <h1 className="display-4 mt-5">{this.state.author}</h1>
                                <p>{this.state.quote}</p>
                                <div className="row">
                                    <div className="col-12 col-lg-12 mx-auto">
                                        {/* Mostrar botón para conectar si no está conectado, de lo contrario mostrar la dirección */}
                                        {!this.state.eth_connected ? (
                                            <button onClick={this.connectWallet} className="btn btn-primary mt-3">
                                                Connect Wallet
                                            </button>
                                        ) : (
                                            <div>
                                                <h6 className="mt-3">Connected with address:</h6>
                                                <p>{this.state.account}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }
}
