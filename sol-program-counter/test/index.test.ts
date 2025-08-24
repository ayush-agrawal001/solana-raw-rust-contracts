import { expect, test } from "bun:test";
import { Connection, Keypair, LAMPORTS_PER_SOL, PublicKey, SystemProgram, Transaction, TransactionInstruction } from "@solana/web3.js";
import { borsh_ser_incre, counter_desr, CounterAccount, counterLength } from "./types";


let adminAccount = Keypair.generate();
let dataAccount = Keypair.generate();
let programId = new PublicKey("F1SFCyhP6p4nzvQZsHg9bh5gGfoRn58Gx3qV9hfp6ezL");
const connection = new Connection("http://127.0.0.1:8899");

test("Account is initialized", async () => {
    const txn = await connection.requestAirdrop(adminAccount.publicKey, 10 * LAMPORTS_PER_SOL );
    await connection.confirmTransaction(txn);


    const data = await connection.getAccountInfo(adminAccount.publicKey);
    
    expect(data?.lamports).toBe(10 * LAMPORTS_PER_SOL)

    const lamports = await connection.getMinimumBalanceForRentExemption(
        counterLength
    );
    
    const instruction = SystemProgram.createAccount({
        fromPubkey : adminAccount.publicKey,
        lamports,
        newAccountPubkey: dataAccount.publicKey,
        programId,
        space : counterLength
    })

    const txn_for_data_ac = new Transaction();
    txn_for_data_ac.add(instruction);

    const txn_for_data_ac_hash = await connection.sendTransaction(txn_for_data_ac, [adminAccount, dataAccount]);
    await connection.confirmTransaction(txn_for_data_ac_hash);

    console.log(dataAccount.publicKey.toBase58());


    const dataAccount_data = await connection.getAccountInfo(dataAccount.publicKey);
    if (!dataAccount_data?.data) {
        throw new Error("Shit")
    }
    const count_data_on_chain = counter_desr(dataAccount_data?.data);

    expect(count_data_on_chain.count).toBe(0);
})



test("Calling Contract", async () => {
    const instruction = new TransactionInstruction({
        programId,
        data: Buffer.from(borsh_ser_incre),
        keys : [{pubkey : dataAccount.publicKey, isSigner : false, isWritable :true}]
    })


    const transaction = new Transaction();
    transaction.add(instruction);
    transaction.recentBlockhash = (await connection.getLatestBlockhash()).blockhash;
    transaction.sign(adminAccount);

    const hash = await connection.sendRawTransaction(transaction.serialize());

    await connection.confirmTransaction(hash)
    
    const dataAccount_data = await connection.getAccountInfo(dataAccount.publicKey);
    if (!dataAccount_data?.data) {
        throw new Error("Shit")
    }
    const count_data_on_chain = counter_desr(dataAccount_data?.data);

    expect(count_data_on_chain.count).toBe(1);

})