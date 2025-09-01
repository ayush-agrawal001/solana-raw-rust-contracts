// 7jkbKzYMpAv6xQaafvVoaNjZ1dEC1dnKmoPU4eKdM31y

use solana_program::{account_info::{AccountInfo, next_account_info}, entrypoint::{ProgramResult}, instruction::{AccountMeta, Instruction}, program::invoke, pubkey::Pubkey, entrypoint};


entrypoint!(process_instruction);

pub fn process_instruction(
    _program_id : &Pubkey,
    accounts : &[AccountInfo],
    _instruction_data : &[u8]
) -> ProgramResult {

    let mut iter = accounts.iter();
    let data_acc = next_account_info(&mut iter)?;
    let double_contract_address = next_account_info(&mut iter)?;

    let instruction = Instruction { 
        program_id: *double_contract_address.key, 
        accounts: vec![AccountMeta{
            is_signer : false,
            is_writable : true,
            pubkey : *data_acc.key
        }],
        data: vec![],
    };

    invoke(&instruction, &[data_acc.clone()])?;

    Ok(())
}