use borsh::{ BorshDeserialize, BorshSerialize };
use solana_program::{
    account_info::{ AccountInfo, next_account_info },
    entrypoint::ProgramResult, entrypoint,
    pubkey::Pubkey,
    msg
};

entrypoint!(process_instruction);

#[derive(BorshDeserialize, BorshSerialize)]
struct CounterData { 
    count : u32
}


pub fn process_instruction(
    _program_id : &Pubkey,
    accounts : &[AccountInfo],
    _instruction_data : &[u8]
) -> ProgramResult {
    
    let data_acc = next_account_info( &mut accounts.iter())?;
    
    let mut counter_data_onchain = CounterData::try_from_slice(&data_acc.data.borrow_mut())?;

    if counter_data_onchain.count == 0 {
        counter_data_onchain.count = 1;
    }else {
        counter_data_onchain.count = counter_data_onchain.count * 2;
    }

    counter_data_onchain.serialize(&mut *data_acc.data.borrow_mut());

    Ok(())

}