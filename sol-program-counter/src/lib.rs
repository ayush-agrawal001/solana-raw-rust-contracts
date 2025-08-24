use borsh::{BorshDeserialize, BorshSerialize};
use solana_program::{
    account_info::{ AccountInfo, next_account_info},
    entrypoint::ProgramResult, entrypoint,
    pubkey::Pubkey,
    msg
};
    
entrypoint!(counter_contract);

#[derive(BorshDeserialize, BorshSerialize)]
enum InstractionType {
    Increment(u32),
    Decrement(u32)
}

#[derive(BorshDeserialize, BorshSerialize)]
struct Counter {
    count : u32,
}

pub fn counter_contract(
    _program_id: &Pubkey,
    accounts : &[AccountInfo],
    instruction_data : &[u8]
) -> ProgramResult {
    
    let acc = next_account_info(&mut accounts.iter())?;
    
    let instruction_type = InstractionType::try_from_slice(instruction_data)?;

    let mut  counter_data = Counter::try_from_slice(&acc.data.borrow())?;

    match instruction_type {
        InstractionType::Increment(value) => {
            msg!("Executing Increment");
            counter_data.count += value;
        },

        InstractionType::Decrement(value) => {
            msg!("Executing Decrement");
            counter_data.count -= value
        }
    }

    counter_data.serialize(&mut *acc.data.borrow_mut());

    msg!("SUCCEDED!!");

    Ok(())

}