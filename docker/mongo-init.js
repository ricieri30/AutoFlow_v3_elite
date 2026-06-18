// Inicializa o replica set single-node (necessario p/ transacoes do Mongo).
// Idempotente: se ja iniciado, nao faz nada. Sai 0 so quando o primary aceita escrita.
try {
  rs.status();
  print('[mongo-init] replica set ja iniciado');
} catch (e) {
  print('[mongo-init] iniciando replica set rs0...');
  rs.initiate({ _id: 'rs0', members: [{ _id: 0, host: 'mongo:27017' }] });
}

let writable = false;
for (let i = 0; i < 30 && !writable; i++) {
  try {
    writable = db.hello().isWritablePrimary === true;
  } catch (err) {
    /* ainda elegendo */
  }
  if (!writable) sleep(1000);
}

if (!writable) {
  print('[mongo-init] ERRO: primary nao ficou pronto a tempo');
  quit(1);
}
print('[mongo-init] replica set pronto (primary aceitando escrita)');
