# do print do Instagram do cliente: 3 posts, logo e o fundo desfocado (as imagens não vão para o repositório)
import cv2,numpy as np
for i in (1,2,3):
    im=cv2.imread(f'../post{i}.jpg');h,w=im.shape[:2];im=im[14:h-(70 if i==3 else 40)]
    m=np.zeros(im.shape[:2],np.uint8);cv2.rectangle(m,(w-140,26),(w-46,140),255,-1);im=cv2.inpaint(im,m,9,cv2.INPAINT_TELEA);cv2.imwrite(f'post{i}.jpg',im,[1,93])
b=cv2.imread('../post2.jpg')[300:640];b=cv2.GaussianBlur(cv2.resize(b,(270,480)),(0,0),5);b=cv2.resize(b,(1080,1920),interpolation=cv2.INTER_CUBIC)
g=cv2.cvtColor(b,cv2.COLOR_BGR2GRAY);k=np.stack([np.interp(np.arange(256),[0,140,255],v) for v in([6,30,70],[20,92,190],[8,28,95])],1).astype(np.uint8);cv2.imwrite('fundo.jpg',cv2.LUT(cv2.merge([g]*3),k.reshape(1,256,3)))
