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
├── .gitignore
└── k8s/
    ├── 01-namespace.yaml     # namespace blockchain-lab
    ├── 02-configmap.yaml     # configuracion no sensible (NETWORK_NAME, CHAIN_ID, RPC_PORT)
    ├── 03-secret.yaml        # secret de demostracion (DEMO_API_KEY)
    ├── 04-statefulset.yaml   # 3 replicas del nodo, cada una con su propio PVC
    └── 05-service.yaml       # service headless y service normal (ClusterIP)
└── informe/
    └── Practica1_Reporte.pdf  # informe de la practica de Kubernetes, con diagrama y evidencias
```

El informe completo de la práctica de Kubernetes, con el diagrama de arquitectura, las evidencias de despliegue y la explicación de escalabilidad, persistencia y separación de configuración en producción, está en [`informe/Practica1_Reporte.pdf`](informe/Practica1_Reporte.pdf).

## Requisitos

Solo se necesita Docker instalado y corriendo. No hace falta instalar Node ni Hardhat en el computador, todo se instala dentro del contenedor.

## Construir y probar, en un solo paso

Desde la carpeta del proyecto, con Docker como único requisito:

```bash
docker build -t registro-hash-docker:latest . && docker run --rm registro-hash-docker:latest
```

Este comando construye la imagen, instala las dependencias y compila el contrato (`npx hardhat compile`), y al terminar corre el contenedor, que ejecuta las 3 pruebas (registrar un hash, verificar un hash correcto y uno alterado, y que los ids salgan consecutivos). No hay que instalar Node ni Hardhat en el computador, ni ejecutar ningún paso extra. Si el contrato tuviera un error, el build ni siquiera termina, así que si llega a correr las pruebas ya es señal de que el contrato compila bien.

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

## Orquestación con Kubernetes

Los manifiestos de la carpeta `k8s/` levantan el mismo nodo (la imagen `alepaute14/registro-hash-docker`, corriendo `npx hardhat node`) en 3 réplicas dentro de un clúster local, por ejemplo el de OrbStack, kind o minikube.

Requisitos: un clúster de Kubernetes local corriendo y `kubectl` apuntando a él (`kubectl config get-contexts`).

Aplicar toda la carpeta en un solo comando. Los archivos están numerados (01 a 05) para que se apliquen en ese orden, así el namespace ya existe cuando se crean los demás recursos dentro de él:

```bash
kubectl apply -f k8s/
```

En unos 45 segundos los 3 pods quedan arriba, sin ningún paso manual adicional. Verificarlo con:

```bash
kubectl get pods -n blockchain-lab
kubectl get statefulset,pvc,svc -n blockchain-lab
```

Probar el RPC a través del Service, sin exponer cada pod por separado:

```bash
kubectl port-forward -n blockchain-lab svc/blockchain-node 18546:8545
curl -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"eth_chainId","params":[],"id":1}' \
  http://localhost:18546
```

Escalar las réplicas (cada una se crea con su propio volumen):

```bash
kubectl scale statefulset/blockchain-node --replicas=5 -n blockchain-lab
```

Cambiar la configuración (el valor de `NETWORK_NAME` en `k8s/02-configmap.yaml`) y reiniciar los pods en orden para que tomen el nuevo valor:

```bash
kubectl apply -f k8s/02-configmap.yaml
kubectl rollout restart statefulset/blockchain-node -n blockchain-lab
kubectl rollout status statefulset/blockchain-node -n blockchain-lab
```

Para desmontar todo:

```bash
kubectl delete namespace blockchain-lab
```
