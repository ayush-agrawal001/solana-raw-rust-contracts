use std::vec;

use borsh::{BorshDeserialize, BorshSerialize};
use serde::{Deserialize, Serialize};


#[derive(Serialize, Deserialize, Debug)]
struct User {
    username : String,
    age : u32
}

#[derive(BorshSerialize, BorshDeserialize, Debug)]
struct UserForBorsh {
    username : String,
    id : u32
}

fn main() {

    //////////////////SERDE -> Serialize and Deseralize //////////////////////////
    let u = User {
        username : String::from("Ayush"),
        age : 20
    };

    // SERDE 
    let serialized_result = serde_json::to_string(&u);

    let json_string = match serialized_result {
        Ok(val) => { println!("\nJSON :- {} ", val); val },
        Err(err) => { println!("some error"); err.to_string() }
    };

    let deserialize_result: Result<User, serde_json::Error> = serde_json::from_str(&json_string);

    println!("{:?}", deserialize_result.unwrap());
    //////////////////////////////////////////////////////////////////////////////////
    
    //////////////////BORSH////////////////////////// 
    let u2 = UserForBorsh {
        id : 00,
        username : String::from("Ayush"),
    };

    let mut buffer = Vec::new();
    let serialize_to_bytes = u2.serialize( &mut buffer);

    println!("Buffer {:?}", buffer);

    let buffer2 = buffer.clone();
    let struct_from_borsh = UserForBorsh::try_from_slice(&buffer2).unwrap();
    
    println!(" UserForBorsh -> {:?} ", struct_from_borsh );

    println!("Hello World!")
}