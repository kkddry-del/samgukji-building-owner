"use strict";
var samples = {};
self.onmessage = function (e) {
  var mix = renderJazz(e.data.spec);
  self.postMessage({key:e.data.key,mix:mix},[mix.buffer]);
};
  function renderJazz(spec) {
    var rate = 16000, beat = 60 / spec[0], shift = spec[1];
    var mix = new Float32Array(Math.round(64 * beat * rate));
    // 베이스, 왼손 보이싱, 오른손의 9th까지
    var chords = [
      [36,52,55,59,62,64,67,71], [33,48,52,55,59,60,64,67],
      [38,53,57,60,64,65,69,72], [31,53,57,59,62,65,69,71],
      [41,52,55,57,60,64,67,69], [40,50,55,59,62,64,67,71],
      [34,50,56,60,65,68,72,74], [33,49,55,59,64,67,71,73]
    ];
    var changes = ["0123452305724630","4501230146520723","2301457345012623","1230457312346523"][spec[2]];
    var phrases = [[4,6,5],[5,4,3],[3,5,6],[6,5,3],[4,3,5],[5,6,4]];
    function note(at, pitch, length, volume, voice) {
      var id = (pitch + shift) + "/" + voice, wave = samples[id];
      if (!wave) {
        wave = samples[id] = new Float32Array(rate * 3);
        var hz = 440 * Math.pow(2,(pitch + shift - 69)/12);
        var decay = [1.45,1.08,2.5,1.98][voice];
        var overtone = [0.28,0.08,0.47,0.60][voice];
        for (var n=0; n<wave.length; n++) {
          var t=n/rate, a=6.2831853*hz*t, env=Math.exp(-decay*t);
          var high = voice===1 ? 4.01 : 3.003;
          wave[n]=Math.min(1,t*125)*env*(Math.sin(a) +
            env*(overtone*Math.sin(2.001*a)+0.15*Math.sin(high*a)));
        }
      }
      var start=Math.round(at*beat*rate), count=Math.min(wave.length,Math.round(length*beat*rate));
      for (var j=0; j<count; j++) mix[(start+j)%mix.length]+=volume*wave[j]*Math.min(1,(count-j)/2300);
    }
    function brush(at, v) {
      var start=Math.round(at*beat*rate), prev=0;
      for (var n=0; n<3800; n++) {
        var noise=Math.random()-0.5;
        mix[(start+n)%mix.length]+=v*(noise-prev)*Math.exp(-n/870)*Math.min(n/75,1);
        prev=noise;
      }
    }
    for (var bar=0; bar<16; bar++) {
      var b=bar*4, c=chords[+changes[bar]], motif=phrases[(spec[3]+[0,1,3,2,0,4,1,5][bar%8])%6];
      note(b,c[0],1.86,0.128,3);
      note(b+2,c[0]+(bar%4===3 ? 12 : 7),1.61,0.092,3);
      for (var k=1;k<=3;k++) {
        note(b+(bar%2 ? 0.61 : 0.04)+k*0.017,c[k],1.86,0.052,0);
        if (bar%4!==3) note(b+2.61+k*0.013,c[k],1.12,0.034,0);
      }
      if (bar!==7 && bar!==14) {
        note(b+(bar%2 ? 0 : 0.62),c[motif[0]],1.32,0.098,spec[4]);
        if (bar%4!==3) {
          note(b+1.63,c[motif[1]],0.64,0.074,spec[4]);
          note(b+2.14,c[motif[2]],1.65,0.088,spec[4]);
        }
        if (bar>=8 && bar%2===0) note(b+3.62,c[4],0.52,0.063,spec[4]);
      }
      brush(b+1.02,0.029); brush(b+3.02,0.024); brush(b+3.63,0.012);
    }
    [0.071,0.129,beat*0.75].forEach(function (delay,i) {
      var d=Math.round(delay*rate), dry=mix.slice(), level=[0.12,0.08,0.085][i];
      for (var j=0;j<mix.length;j++) mix[(j+d)%mix.length]+=dry[j]*level;
    });
    return mix;
  }

