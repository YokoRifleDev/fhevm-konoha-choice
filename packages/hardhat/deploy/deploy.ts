import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  const deployedFHEKonohaChoice = await deploy("FHEKonohaChoice", {
    from: deployer,
    log: true,
  });

  console.log(`FHEKonohaChoice contract: `, deployedFHEKonohaChoice.address);
};
export default func;
func.id = "deploy_FHEKonohaChoice"; // id required to prevent reexecution
func.tags = ["FHEKonohaChoice"];
