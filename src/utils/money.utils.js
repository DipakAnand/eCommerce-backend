const toPaise = (amount) => {
  const value = String(amount);

  if (!/^\d+(\.\d{1,2})?$/.test(value)) {
    throw new Error("Invalid monetary amount");
  }

  const [whole, fraction = ""] = value.split(".");

  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0"));
};

const fromPaise = (amount) => {
  if (typeof amount !== "bigint" || amount < 0n) {
    throw new Error("Invalid paise amount");
  }

  const whole = amount / 100n;

  const fraction = (amount % 100n).toString().padStart(2, "0");

  return `${whole}.${fraction}`;
};

module.exports = {
  toPaise,
  fromPaise,
};
