import { getStorefront } from "@/themes/shared/store-config";
export const getTokenFromDB = async () => {
    try {
      const store = await getStorefront();
      const res = await fetch(`${store.ams.baseUrl}/payment-tokens?type=bkash`, {
        headers: {
          AmsPrivateKey: store.ams.privateKey ?? "",
        },
        cache: "no-store", //this is important
      });
      const tokenInfo = await res.json();
      return tokenInfo;
    } catch (e) {
      console.error("Error generating token:", e);
      return { data: { is_valid: false } }; // Indicate failure
    }
  };
  
  export const saveTokenToDB = async (token: string) => {
    const payload = {
      token: token,
      type: "Bkash",
      time: 50, //In minutes
    };
    try {
      const store = await getStorefront();
      const res = await fetch(`${store.ams.baseUrl}/payment-tokens`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          AmsPrivateKey: store.ams.privateKey ?? "",
        },
        body: JSON.stringify(payload),
      });
      const tokenInfo = await res.json();
      return tokenInfo;
    } catch (e) {
      console.error("Error generating token:", e);
      return { data: { is_valid: false } }; // Indicate failure
    }
  };