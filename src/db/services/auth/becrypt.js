// becrypt
import bcrypt from "bcrypt";

function hashPassword(password) {
  return new Promise((resolve, reject) => {
    bcrypt.hash(password + process.env.PEPPER, 10, (err, hash) => {
      if (err) {
        return reject(err);
      }
      resolve(hash);
    });
  });
}

function comparePassword(password, hash) {


  return new Promise((resolve, reject) => {
    bcrypt.compare(password + process.env.PEPPER, hash, (err, isMatch) => {
      if (err) {
        return reject(err);
      }
      resolve(isMatch);
    });
  });
}

function createAdminRegisterUserKey(password) {
  return new Promise((resolve, reject) => {
    bcrypt.hash(
      password + process.env.PRIVATE_PERRER + process.env.PEPPER,
      14,
      (err, hash) => {
        if (err) {
          return reject(err);
        }
        resolve(hash);
      }
    );
  });
}

export { hashPassword, comparePassword, createAdminRegisterUserKey };
