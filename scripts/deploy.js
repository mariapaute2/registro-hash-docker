const hre = require("hardhat");

async function main() {
  const RegistroHash = await hre.ethers.getContractFactory("RegistroHash");
  const registro = await RegistroHash.deploy();
  await registro.waitForDeployment();

  console.log("RegistroHash desplegado en:", await registro.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
