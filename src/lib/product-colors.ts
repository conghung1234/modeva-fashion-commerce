const names:Record<string,string>={CRM:"Kem",BLU:"Xanh dương",BWS:"Kẻ xanh trắng",OLV:"Xanh ô liu",SND:"Màu cát",BUR:"Đỏ rượu vang",WHT:"Trắng",PNK:"Hồng nhạt",BLK:"Đen",NVY:"Xanh đậm",RST:"Cam đất",CNS:"Kẻ kem xanh đậm",LAV:"Tím nhạt",SGE:"Xanh lá nhạt",BRN:"Nâu",CAM:"Nâu vàng",GRY:"Xám",BEI:"Be",ROS:"Hồng đất",IND:"Xanh chàm",LBL:"Xanh nhạt"};
export function colorName(code:string){return names[code.trim().toUpperCase()]??"Màu chưa có tên";}

export const productColors=Object.entries(names).map(([code,name])=>({code,name}));
