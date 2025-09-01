import { Connection, Keypair, LAMPORTS_PER_SOL, PublicKey, SystemProgram, Transaction, TransactionInstruction } from "@solana/web3.js";
import { expect, test } from "bun:test"
import * as borsh from "borsh"

const adminKey = Keypair.generate();
const data_account = Keypair.generate();
const contractKey = new PublicKey("88y1MvBx7u2BD9xbxef9rAvUXZHREBF7tKLbPS8fFF7z");

console.log("adminKey", adminKey.publicKey.toBase58());
console.log("data", data_account.publicKey.toBase58());

class CounterAccount {
    count : number

    constructor ({ count } : { count : number }) {
        this.count = count
    }
}

const schema : borsh.Schema = {
    struct : {
        count : "u32"
    }
}

const value = new CounterAccount({count : 0});
const counterDataAc_len = borsh.serialize(schema, value).length;
const svm = new Connection("http://127.0.0.1:8899");

test("Initailizing account", async () => {
    const txn_airdrop = await svm.requestAirdrop(adminKey.publicKey, 10 * LAMPORTS_PER_SOL)
    console.log(txn_airdrop)
    console.log("---------------")
    const latestBlockHash = await svm.getLatestBlockhash();
    await svm.confirmTransaction({
        signature : txn_airdrop,
        lastValidBlockHeight : latestBlockHash.lastValidBlockHeight,
        blockhash : latestBlockHash.blockhash
    });
    console.log("Airdrop Confirmed ");
    console.log("---------------")


    const data = await svm.getAccountInfo(adminKey.publicKey);
    
    console.log("admin lamports ", data?.lamports);

    const lamports = await svm.getMinimumBalanceForRentExemption(counterDataAc_len);
    
    const ixs = SystemProgram.createAccount({
        fromPubkey : adminKey.publicKey,
        lamports,
        programId : contractKey,
        newAccountPubkey : data_account.publicKey,
        space : counterDataAc_len
    })
    const tx = new Transaction();
    tx.add(ixs);

    const txn_hash = await svm.sendTransaction(tx, [adminKey, data_account]);
    await svm.confirmTransaction(txn_hash);

    const data_onChain_len = (await svm.getAccountInfo(data_account.publicKey))?.data.length;
    const data_onChain_bal = (await svm.getAccountInfo(data_account.publicKey))?.lamports;

    expect(data_onChain_len).toBe(4);
    expect(data_onChain_bal).toBe(lamports);
})

test("Intereacting with contract", async () => {

    const doubleIt = async () => {
        const latestBlockHash = await svm.getLatestBlockhash();
        const ixs = new TransactionInstruction({
            programId : contractKey,
            keys : [
                { pubkey: data_account.publicKey, isSigner : false, isWritable : true}
            ],
            data : Buffer.from("")
        });
    
        const txn = new Transaction();
        txn.add(ixs);
        txn.recentBlockhash = latestBlockHash.blockhash
        txn.sign(adminKey);
        
        const hash = await svm.sendRawTransaction(txn.serialize());
        
        await svm.confirmTransaction(hash);
    }
    
    await doubleIt();
    await doubleIt();
    await doubleIt();
    await doubleIt();

    const data_account_data = await svm.getAccountInfo(data_account.publicKey);
    if (!data_account_data?.data) {
        throw new Error("Shit")
    }
    const count_data_on_chain = borsh.deserialize(schema, data_account_data.data) as CounterAccount;
    
    console.log(count_data_on_chain.count);
    expect(count_data_on_chain.count).toBe(8);
    expect(data_account_data.data[0]).toBe(8);

})

test("Calling Proxy program", async () => {

    const latestBlockHash = await svm.getLatestBlockhash();
    const ixs = new TransactionInstruction({
        programId : new PublicKey("7jkbKzYMpAv6xQaafvVoaNjZ1dEC1dnKmoPU4eKdM31y"),
        keys : [
            {pubkey : data_account.publicKey, isSigner : false, isWritable : true},
            {pubkey : contractKey, isSigner : false, isWritable : true},
        ],
        data : Buffer.from("")
    })

    const txn = new Transaction();
    txn.add(ixs);
    txn.recentBlockhash = latestBlockHash.blockhash;
    txn.sign(adminKey);

    const hash = await svm.sendRawTransaction(txn.serialize());
    await svm.confirmTransaction(hash);

    const data_account_data = await svm.getAccountInfo(data_account.publicKey);
    if (!data_account_data?.data) {
        throw new Error("Shit")
    }
    const count_data_on_chain = borsh.deserialize(schema, data_account_data.data) as CounterAccount;

    console.log(count_data_on_chain.count);
    expect(count_data_on_chain.count).toBe(16);
    
})