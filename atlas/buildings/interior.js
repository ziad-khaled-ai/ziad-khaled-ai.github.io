function interior(i){
 box(0,0,4,90,84,2,fire);box(0,0,6,86,80,1,ink);
 box(0,-39,7,84,2,26);box(-42,0,7,2,80,26);
 if(i===1){box(0,-37,14,56,2,16,glass);box(0,-37,29,56,2,1,fire);box(-24,-25,7,20,8,9)}
 for(let z=-1;z<=1;z++)for(let x=-1;x<=1;x++){
 let a=x*25,b=z*20+5;
 switch(i){
 case 0:box(a,b,7,14,14,29,metal);for(let j=10;j<36;j+=4){box(a,b+7,j,12,1,3,ink);box(a+4,b+8,j,1,1,1,fire)}break;
 case 1:box(a,b,7,12,5,7,metal);box(a,b,14,17,8,2);box(a,b+7,7,7,5,5,fire);break;
 case 2:box(a,b,7,18,9,24);for(let k=-6;k<=6;k+=3)box(a+k,b+5,9,2,2,k+14,k===3?fire:glass);break;
 case 3:if(!z){box(a,0,7,17,54,5,metal);box(a,0,13,13,35,6,x?ivory:fire);box(a,0,19,12,19,5,glass)}break;
 case 4:drum(a,b,7,8,7+(x+z)*3,glass);drum(a,b,14+(x+z)*3,6,2,x===z?fire:ivory);break;
 case 5:box(a/2,b/2,9,Math.abs(a)+1,1,1,fire);drum(a,b/2,7,5,13,metal);drum(a,b/2,20,5,3,fire);break;
 case 6:box(a,b,7,21,12,9);drum(a,b,16,5,8,glass);drum(a,b,24,5,2,fire)
 }}
}