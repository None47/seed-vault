export async function getPincodeDetails(pincode: string) {
  const res = await fetch(`https://api.postalpincode.in/pincode/${pincode}`, { cache: "no-store" });
  const data = await res.json();

  if (data[0]?.Status === "Success") {
    return {
      city: data[0].PostOffice[0].District as string,
      state: data[0].PostOffice[0].State as string,
      valid: true
    };
  }

  return { valid: false, city: "", state: "" };
}
