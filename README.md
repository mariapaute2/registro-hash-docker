# Registro de hashes documentales en un contenedor Docker

Entorno reproducible para un smart contract escrito en Solidity, empaquetado con Docker. El contrato, `RegistroHash`, ancla en una red blockchain el hash de un documento (por ejemplo, un pliego o una factura de un proceso de compra pública), sin almacenar el documento en sí. Cualquiera puede luego recalcular el hash del documento y compararlo contra el registrado, para verificar que no fue alterado.

## Estructura del repositorio

```
.
├── contracts/
│   └── RegistroHash.sol      # Contrato: registrar, obtener y verificar un hash
├── scripts/
│   └── deploy.js             # Script de despliegue en la red local de Hardhat
├── test/
│   └── RegistroHash.test.js  # Pruebas unitarias (registro, verificación, ids)
├── hardhat.config.js
├── package.json
├── Dockerfile
├── .dockerignore
└── .gitignore
```

## Requisitos

Solo se necesita tener Docker instalado y en ejecución. No se requiere instalar Node.js, Hardhat ni ninguna dependencia de forma local, porque todo se resuelve dentro del contenedor.

## Construir la imagen

Desde la raíz del repositorio:

```bash
docker build -t registro-hash-docker:latest .
```

Durante la construcción se instalan las dependencias (`npm install`) y se compila el contrato (`npx hardhat compile`). Si la compilación falla, la imagen no se construye, de modo que una imagen construida ya es evidencia de que el contrato compila correctamente.

## Ejecutar las pruebas

```bash
docker run --rm registro-hash-docker:latest
```

El contenedor ejecuta `npx hardhat test` al iniciar y muestra el resultado de las tres pruebas unitarias: registro de un hash, verificación de un hash correcto e incorrecto, y asignación de ids consecutivos.

## Reproducir el build y publicarlo en Docker Hub

```bash
docker build -t <usuario_dockerhub>/registro-hash-docker:latest .
docker login
docker push <usuario_dockerhub>/registro-hash-docker:latest
```

Una vez publicada, la imagen puede extraerse desde cualquier equipo con:

```bash
docker pull <usuario_dockerhub>/registro-hash-docker:latest
docker run --rm <usuario_dockerhub>/registro-hash-docker:latest
```

## Despliegue local del contrato

Para desplegar el contrato en la red local de Hardhat, dentro del contenedor:

```bash
docker run --rm --entrypoint npx registro-hash-docker:latest hardhat run scripts/deploy.js
```

## Notas de seguridad

El repositorio no incluye credenciales, llaves privadas ni archivos `.env`. El despliegue mostrado usa la red local y las cuentas de prueba que Hardhat genera automáticamente para cada ejecución, no una red real ni fondos reales.
