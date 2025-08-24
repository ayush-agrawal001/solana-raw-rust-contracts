import * as borsh from "borsh";

//Rust
// struct Counter {
//     count : u32,
// }
export class CounterAccount {
    count : number;

    constructor ( { count } : { count : number }) {
        this.count = count;
    }
}

export const schema : borsh.Schema = {
    struct : {
        count : "u32",
    }
}

const testing = new CounterAccount({ count : 0 });

export const counter =  borsh.serialize(schema, testing);
export const counterLength = counter.length ;

export const counter_desr = (buffer : Uint8Array) => borsh.deserialize(schema, buffer) as CounterAccount;


// Rust
// enum InstractionType {
//     Increment(u32),
//     Decrement(u32)
// }


class IncrementInstruction {
    Increment: number;

    constructor({ Increment }: { Increment: number }) {
        this.Increment = Increment;
    }
}

class DecrementInstruction {
    Decrement: number;

    constructor({ Decrement }: { Decrement: number }) {
        this.Decrement = Decrement;
    }
}

export const instructionSchema: borsh.Schema = {
    enum: [
        {
            struct: {
                Increment: "u32"
            }
        },
        {
            struct: {
                Decrement: "u32"
            }
        }
    ]
}

// Create increment instruction
const incrementInstruction = new IncrementInstruction({ Increment: 1 });
export const borsh_ser_incre = borsh.serialize(instructionSchema, incrementInstruction);

const decrementInstruction = new DecrementInstruction({ Decrement: 1 });
export const borsh_ser_decre = borsh.serialize(instructionSchema, decrementInstruction);


export const instruction_desr = (buffer: Uint8Array) => 
    borsh.deserialize(instructionSchema, buffer);
