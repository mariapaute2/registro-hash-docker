# Registro de hashes documentales en un contenedor Docker

Este proyecto es un smart contract en Solidity, llamado `RegistroHash`, que guarda en la blockchain el hash de un documento, por ejemplo un pliego o una factura de una compra pública. No guarda el documento, solo su huella digital, así cualquiera puede sacar el hash del documento otra vez y compararlo con el registrado para ver si cambió.

Todo el entorno corre dentro de Docker, para que se pueda construir y probar igual en cualquier computador.

## Estructura del repositorio

```
.
├── contracts/
│   └── RegistroHash.sol      # el contrato: registrar, obtener y verificar un hash
├── scripts/
│   └── deploy.js             # despliega el contrato en la red local de Hardhat
├── test/
│   └── RegistroHash.test.js  # pruebas unitarias
├── hardhat.config.js
├── package.json
├── Dockerfile
├── .dockerignore
└── .gitignore
```

## Requisitos

Solo se necesita Docker instalado y corriendo. No hace falta instalar Node ni Hardhat en el computador, todo se instala dentro del contenedor.

## Construir la imagen

Desde la carpeta del proyecto:

```bash
docker build -t registro-hash-docker:latest .
```

El build instala las dependencias y compila el contrato (`npx hardhat compile`). Si el contrato tuviera un error, la imagen ni siquiera se termina de construir, así que si el build termina bien ya es señal de que el contrato compila.

## Correr las pruebas

```bash
docker run --rm registro-hash-docker:latest
```

Al levantar el contenedor corren las 3 pruebas (registrar un hash, verificar un hash correcto y uno alterado, y que los ids salgan consecutivos).

## Publicarlo en Docker Hub

```bash
docker build -t alepaute14/registro-hash-docker:latest .
docker login
docker push alepaute14/registro-hash-docker:latest
```

Y para bajarla y correrla desde otro computador:

```bash
docker pull alepaute14/registro-hash-docker:latest
docker run --rm alepaute14/registro-hash-docker:latest
```

## Desplegar el contrato localmente

```bash
docker run --rm --entrypoint npx registro-hash-docker:latest hardhat run scripts/deploy.js
```

Esto despliega el contrato en la red local que trae Hardhat.

## Seguridad

No hay credenciales, llaves privadas ni archivos `.env` en el repositorio. El despliegue de ejemplo usa la red local de Hardhat con cuentas de prueba que ella misma genera, no una red real.
