// HFqajPR6zEFnvdLZTY1uiRRtx212BLYZuawiHNENBwWS

use solana_program::{
    account_info::{AccountInfo, next_account_info}, 
    entrypoint::{ProgramResult}, 
    native_token::LAMPORTS_PER_SOL, 
    program::invoke_signed, 
    pubkey::Pubkey, 
    system_instruction::create_account, 
    system_program::ID as SYSTEM_PROGRAM_ID,
    entrypoint

};

entrypoint!(process_instruction);

pub fn process_instruction (
    program_id : &Pubkey,
    accounts : &[AccountInfo],
    _instruction_data : &[u8]
) -> ProgramResult {
    
    let mut iter = accounts.iter();
    
    let payer_account = next_account_info(&mut iter)?;
    let pda_account = next_account_info(&mut iter)?;
    let _system_program_id = next_account_info(&mut iter)?;

    let seeds = [payer_account.key.as_ref(), b"ayush"];

    let (_pda_pub_id, bump) = Pubkey::find_program_address(&seeds, &program_id);

    let ixs = create_account(&(*payer_account.key) , &(*pda_account.key), 1 * LAMPORTS_PER_SOL, 4, &SYSTEM_PROGRAM_ID);

    let signer_seeds = &[payer_account.key.as_ref(), b"ayush", &[bump]];
    
    invoke_signed(&ixs, accounts, &[signer_seeds])?;

    Ok(())
}