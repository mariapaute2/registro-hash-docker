const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("RegistroHash", function () {
  let registro;

  beforeEach(async function () {
    const RegistroHash = await ethers.getContractFactory("RegistroHash");
    registro = await RegistroHash.deploy();
    await registro.waitForDeployment();
  });

  it("registra un hash y lo recupera correctamente", async function () {
    const [owner] = await ethers.getSigners();
    const hash = ethers.keccak256(ethers.toUtf8Bytes("documento-compra-publica-001"));

    await (await registro.registrarHash(hash)).wait();

    const [hashGuardado, remitente] = await registro.obtenerRegistro(0);
    expect(hashGuardado).to.equal(hash);
    expect(remitente).to.equal(owner.address);
    expect(await registro.totalRegistros()).to.equal(1n);
  });

  it("verifica correctamente si un hash coincide con el registrado", async function () {
    const hash = ethers.keccak256(ethers.toUtf8Bytes("documento-compra-publica-002"));
    await (await registro.registrarHash(hash)).wait();

    expect(await registro.verificarHash(0, hash)).to.equal(true);

    const hashAlterado = ethers.keccak256(ethers.toUtf8Bytes("documento-alterado"));
    expect(await registro.verificarHash(0, hashAlterado)).to.equal(false);
  });

  it("asigna ids consecutivos a registros distintos", async function () {
    const hashA = ethers.keccak256(ethers.toUtf8Bytes("documento-A"));
    const hashB = ethers.keccak256(ethers.toUtf8Bytes("documento-B"));

    await (await registro.registrarHash(hashA)).wait();
    await (await registro.registrarHash(hashB)).wait();

    expect(await registro.totalRegistros()).to.equal(2n);
    const [, , marcaTiempoB] = await registro.obtenerRegistro(1);
    expect(marcaTiempoB).to.be.greaterThan(0n);
  });
});
