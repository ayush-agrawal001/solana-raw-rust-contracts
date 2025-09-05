import { test, expect } from "bun:test"
import { Connection, Keypair, LAMPORTS_PER_SOL, PublicKey, SystemProgram, Transaction, TransactionInstruction } from "@solana/web3.js"


const connection = new Connection("http://127.0.0.1:8899");

const admin_address =  Keypair.generate();
const program_address =  new PublicKey("HFqajPR6zEFnvdLZTY1uiRRtx212BLYZuawiHNENBwWS");

const [pda, bump] = PublicKey.findProgramAddressSync([admin_address.publicKey.toBuffer(), Buffer.from("ayush")], program_address);

test('Initiate Accounts', async () => { 
    const txn_airdrop = await connection.requestAirdrop(admin_address.publicKey, 10 * LAMPORTS_PER_SOL);
    await connection.confirmTransaction(txn_airdrop);
    console.log("Airdrop done")

    const ixs = new TransactionInstruction({
        keys : [
            {
                pubkey : admin_address.publicKey, isSigner : true, isWritable : false
            },
            {
                pubkey : pda, isSigner : false, isWritable : true
            },
            {
                pubkey : SystemProgram.programId, isSigner : false, isWritable : false
            }
        ],
        programId : program_address,
        data : Buffer.from("")
    });

    const latestBlockHash = await connection.getLatestBlockhash();
    
    const txn = new Transaction();
    txn.add(ixs);
    txn.recentBlockhash = latestBlockHash.blockhash;
    txn.feePayer = admin_address.publicKey
    txn.sign(admin_address);
    
    const res = await connection.sendRawTransaction(txn.serialize());
    await connection.confirmTransaction(res);
    
    const balance = await connection.getBalance(pda);

    console.log(balance);
    expect(balance).toBe(1 * LAMPORTS_PER_SOL)

})