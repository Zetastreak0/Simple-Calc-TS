import * as readline from "node:readline/promises";
import {stdin as input, stdout as output} from "node:process";

function disclaimer(){
	console.log("Four Function Calculator\n");
	
	console.log("Options:\n");
	console.log("\ti - Information\n\tq - Quit\n\tk - Switch modes\n\td - review disclaimer (this thing)");
}
function information(){
	console.log("Valid operations: '+', '-', '*', '/'\n");
	console.log("Modes:\n");
	console.log("\tMDAS - multiplication and division -> addition and subtraction\n\tStraight - no order preference");
}
function switchModes(mode: string): string{
	return ((mode === "MDAS")? "Straight" : "MDAS");
}
function isDigits(subject: string): boolean{
	return /^\d+$/.test(subject);
}

async function receive(): string{
	const rl = readline.createInterface({input, output});
	const raw_operation: string = await rl.question("Enter operation: \n");
	rl.close();
	return raw_operation;
}
function clean(operands: number[], operators: number[], raw_expression: string){
	const operation = raw_expression.trim();
	let buffer: string = "";
	for(let i: number = 0; i < operation.length; i++){
		if(!(isDigits(operation.charAt(i))) || !(isDigits(buffer))){
			if(isDigits(buffer) && operands.length - operators.length < 2){
				operands.push(parseInt(buffer));
			}
			else if(buffer === "+" || buffer === "-" || buffer === "*" || buffer === "/"){
				operators.push(buffer);
			}
			buffer = "";
		}
		buffer += operation.charAt(i);
		if(i === operation.length - 1 && isDigits(buffer) && operands.length - operators.length < 2){
			operands.push(parseInt(buffer));
		}
	}
}
function solve(operands: number[], operators: number[], mode: string): number{
	let res: number = operands[0];
	while(operators.length > 0){
		if(operators[0] === "*" || operators[0] === "/"){
			if(operators[0] === "/" && operands[1] === 0){console.log("Divide-by-zero catch\n\n"); return;}
			res = (operators[0] === "*")? res * operands[1] : res / operands[1];
		}
		else if(mode === "MDAS" && operators.length > 1 && (operators[1] === "*" || operators[1] === "/")){
			if(operators[1] === "/" && operands[2] === 0){console.log("Divide-by-zero catch\n\n"); return;}
			operands[1] = (operators[1] === "*")? operands[1] * operands[2] : operands[1] / operands[2];
			operators.splice(1, 1);
			operands.splice(2, 1);
			continue;
		}
		else if(operators[0] === "+"){
			res += operands[1];
		}
		else if(operators[0] === "-"){
			res -= operands[1];
		}
		operators.splice(0, 1);
		operands.splice(0, 1);
	}
	return res;
}
async function main(){
	console.log("")
	let mode: string = "MDAS"
	while(true){
		let operands: number[] = [];
		let operators: number[] = [];

		const problem: string = await receive();

		if(problem.charAt(0) === "q"){
			console.log("closed\n\n");
			break;
		}
		else if(problem.charAt(0) === "i"){information(); continue;}
		else if(problem.charAt(0) === "d"){disclaimer(); continue;}
		else if(problem.charAt(0) === "k"){mode = switchModes(mode); continue;}

		clean(operands, operators, problem);

		console.log(`\nanswer: ${solve(operands, operators, mode)}\n\n`);
	}
}

main();
