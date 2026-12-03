import * as readline from "node:readline/promises";
import {stdin as input, stdout as output} from "node:process";

function disclaimer(){
	console.log("Four Function Calculator\n");
	
	console.log("Options:\n");
	console.log("\ti - Information\n\tq - Quit\n\tk - Switch modes\n\td - review disclaimer (this thing)\n\ts - Set Significant value");
}
function information(){
	console.log("Valid operations: '+', '-', '*', '/'\n");
	console.log("Modes:\n");
	console.log("\tMDAS - multiplication and division -> addition and subtraction\n\tStraight - no order preference");
}
function switchModes(mode: string): string{
	return ((mode === "MDAS")? "Straight" : "MDAS");
}
async function setSig(sig: number): number{
	console.log(`Previous significant digits value: ${sig}`);
	let item: string = await receive("Enter new siginificant digits value (only integer values are accepted): ");
	item = item.trim();
	if(isNumber(item) && parseInt(item) >= 0 && parseInt(item) <= 8){return parseInt(item);}
	else{
		console.log("Invalid type or amount, enter an integer between 0 and 8\n\n");
		return sig;
	}
}
function containsDot(subject: string): boolean{
	return /\.+/.test(subject);
}
function isNumber(subject: string): boolean{
	return /^-?\d+(\.\d+)?$/.test(subject);
}

async function receive(message: string): string{
	const rl = readline.createInterface({input, output});
	const raw_operation: string = await rl.question(message);
	rl.close();
	return raw_operation;
}
function clean(operands: number[], operators: number[], raw_expression: string){
	const operation = raw_expression.trim();
	let buffer: string = "";
	for(let i: number = 0; i < operation.length; i++){
		if((!(isNumber(operation.charAt(i))) && !(containsDot(operation.charAt(i)))) || (!(isNumber(buffer)) && !(containsDot(buffer)))){
			if(isNumber(buffer) && operands.length - operators.length < 2){
				operands.push(Number(buffer));
			}
			else if(buffer === "+" || buffer === "-" || buffer === "*" || buffer === "/"){
				operators.push(buffer);
			}
			buffer = "";
		}
		buffer += operation.charAt(i);
		if(i === operation.length - 1 && isNumber(buffer) && operands.length - operators.length < 2){
			operands.push(Number(buffer));
		}
	}
}
function solve(operands: number[], operators: number[], mode: string, sig: number): number{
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
	return res.toFixed(sig);
}
function read(operands: string[], operators: string[]): void{
	let i: number = 0;
	let j: number = 0;
	while(i < operands.length){
		if(i === j){
			process.stdout.write(`${operands?.[i]} `);
			i++;
			if(i >= operands.length){return;}
			else{continue;}
		}
		process.stdout.write(`${operators?.[j]} `);
		j++;	
	}
}
async function main(){
	let mode: string = "MDAS";
	let digits: number = 3;

	let relay: boolean = false;
	while(true){
		let operands: number[] = [];
		let operators: number[] = [];

		const problem: string = await receive("Enter Operation: ");

		if(problem.charAt(0) === "q"){
			console.log("closed\n\n");
			break;
		}
		else if(problem.charAt(0) === "i"){information(); continue;}
		else if(problem.charAt(0) === "d"){disclaimer(); continue;}
		else if(problem.charAt(0) === "k"){mode = switchModes(mode); continue;}
		else if(problem.charAt(0) === "r"){relay = true; continue;}
		else if(problem.charAt(0) === "s"){digits = await setSig(digits); continue;}

		clean(operands, operators, problem);

		if(relay){read(operands, operators); console.log("\n\n");}

		console.log(`\nanswer: ${solve(operands, operators, mode, digits)}\n\n`);
	}
}

main();
