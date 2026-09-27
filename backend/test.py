barker_code="10110111000"

data_bits=input('Enter data bits ')
encoded_bits=""

for bit in data_bits:
    for chip in barker_code:
        encoded_bits+=str(int(bit)^int(chip))

print("Spread Spectrum: ",encoded_bits)
print("Receiver side ")
recovered_bits=""
for i in range(0,len(encoded_bits),11):
    block=encoded_bits[i:i+11]
    decoded_block=""
    for j in range(11):
        decoded_block+=str(int(barker_code[j])^int(block[j]))
    if decoded_block.count(("1"))>decoded_block.count(("0")):
        recovered_bits+="1"
    else:
        recovered_bits+="0"

print("Recovered bits: ",recovered_bits)
if(data_bits==recovered_bits):
    print("Same as transmitted")
else:
    print("Error")