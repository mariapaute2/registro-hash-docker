// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @notice Registro inmutable de hashes de documentos, pensado como anclaje
/// de evidencia para procesos de compra publica (pliegos, actas, facturas).
/// El contrato no guarda el documento en si, solo su huella criptografica.
contract RegistroHash {
    struct Registro {
        bytes32 hash;
        address remitente;
        uint256 marcaTiempo;
    }

    mapping(uint256 => Registro) private registros;
    uint256 public totalRegistros;

    event HashRegistrado(
        uint256 indexed id,
        bytes32 hash,
        address indexed remitente,
        uint256 marcaTiempo
    );

    /// @notice Registra un nuevo hash y devuelve el id asignado.
    function registrarHash(bytes32 _hash) external returns (uint256) {
        uint256 id = totalRegistros;
        registros[id] = Registro(_hash, msg.sender, block.timestamp);
        totalRegistros += 1;

        emit HashRegistrado(id, _hash, msg.sender, block.timestamp);
        return id;
    }

    /// @notice Devuelve el hash, el remitente y la marca de tiempo de un registro.
    function obtenerRegistro(uint256 _id)
        external
        view
        returns (bytes32 hash, address remitente, uint256 marcaTiempo)
    {
        Registro memory r = registros[_id];
        return (r.hash, r.remitente, r.marcaTiempo);
    }

    /// @notice Compara un hash recalculado contra el registrado en la cadena.
    function verificarHash(uint256 _id, bytes32 _hash) external view returns (bool) {
        return registros[_id].hash == _hash;
    }
}
