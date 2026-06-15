const dns = require('dns').promises;

async function test() {
  try {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
    console.log('DNS servers set to 8.8.8.8, 1.1.1.1');
    const srv = await dns.resolveSrv('_mongodb._tcp.cluster0.5rektrn.mongodb.net');
    console.log('SRV Records:', srv);
  } catch (err) {
    console.error('SRV Resolution failed:', err);
  }

  try {
    const txt = await dns.resolveTxt('cluster0.5rektrn.mongodb.net');
    console.log('TXT Records:', txt);
  } catch (err) {
    console.error('TXT Resolution failed:', err);
  }
}

test();
