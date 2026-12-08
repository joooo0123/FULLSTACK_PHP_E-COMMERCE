<?php
require_once __DIR__.'/session.php';
header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store, private');
function out($status,$data){http_response_code($status);echo json_encode($data,JSON_UNESCAPED_UNICODE);exit;}
function need_user(){ $u=session_user(); if(!$u)out(401,['error'=>'Please sign in first.']); return $u; }
$method=$_SERVER['REQUEST_METHOD'];$action=$_GET['action']??$_POST['action']??'';$u=session_user();
if($method==='GET' && $action==='bootstrap'){
 $products=$pdo->query('SELECT id,name,price,category_slug AS cat,badge,shape,blurb,description,specs,image_path AS image FROM products WHERE active=1 ORDER BY sort_order,id')->fetchAll();
 foreach($products as &$p){$p['price']=(float)$p['price'];$p['specs']=json_decode($p['specs']?:'[]',true)?:[];}unset($p);
 $state=['cart'=>[],'wishlist'=>[],'orders'=>[],'profile'=>['phone'=>'','address'=>'','city'=>'','region'=>'','zip'=>'']];
 if($u){$s=$pdo->prepare('SELECT product_id,quantity FROM cart_items WHERE user_id=?');$s->execute([$u['id']]);$state['cart']=array_map(fn($r)=>['id'=>$r['product_id'],'qty'=>(int)$r['quantity']],$s->fetchAll());
 $s=$pdo->prepare('SELECT product_id FROM wishlist_items WHERE user_id=?');$s->execute([$u['id']]);$state['wishlist']=array_column($s->fetchAll(),'product_id');
 $s=$pdo->prepare('SELECT id,order_number,status,subtotal,shipping,tax,total,shipping_name,shipping_email,shipping_address,shipping_city,shipping_zip,created_at FROM orders WHERE user_id=? ORDER BY id DESC');$s->execute([$u['id']]);$orders=$s->fetchAll();
 foreach($orders as &$o){
  $numericOrderId=(int)$o['id'];
  $o['id']=$o['order_number'];
  $o['date']=substr($o['created_at'],0,10);
  $o['datetime']=$o['created_at'];
  $o['subtotal']=(float)$o['subtotal'];$o['shipping']=(float)$o['shipping'];$o['tax']=(float)$o['tax'];$o['total']=(float)$o['total'];
  $s2=$pdo->prepare('SELECT oi.product_id AS id,oi.quantity AS qty,oi.unit_price,p.name,p.category_slug AS cat,p.image_path AS image FROM order_items oi JOIN products p ON p.id=oi.product_id WHERE oi.order_id=?');
  $s2->execute([$numericOrderId]);
  $o['items']=$s2->fetchAll();
  foreach($o['items'] as &$item){$item['qty']=(int)$item['qty'];$item['unit_price']=(float)$item['unit_price'];}unset($item);
  $o['userId']=$u['id'];
 }unset($o);$state['orders']=$orders;
 $s=$pdo->prepare('SELECT phone,address,city,region,zip_code AS zip FROM user_profiles WHERE user_id=?');$s->execute([$u['id']]);$state['profile']=$s->fetch()?:$state['profile'];}
 out(200,['user'=>$u,'products'=>$products,'state'=>$state]);
}
if($method!=='POST')out(405,['error'=>'Method not allowed']);
if($action==='cart_add'||$action==='cart_set'||$action==='wishlist_toggle'||$action==='profile_extra'||$action==='checkout')$u=need_user();
if($action==='cart_add'||$action==='cart_set'){
 $id=trim((string)($_POST['id']??''));$qty=max(0,min(9,(int)($_POST['qty']??1)));$s=$pdo->prepare('SELECT id FROM products WHERE id=? AND active=1');$s->execute([$id]);if(!$s->fetch())out(404,['error'=>'Product not found']);
 if($action==='cart_add'){$s=$pdo->prepare('INSERT INTO cart_items(user_id,product_id,quantity) VALUES(?,?,?) ON DUPLICATE KEY UPDATE quantity=LEAST(9,quantity+VALUES(quantity))');$s->execute([$u['id'],$id,max(1,$qty)]);}
 else {if($qty===0)$pdo->prepare('DELETE FROM cart_items WHERE user_id=? AND product_id=?')->execute([$u['id'],$id]);else $pdo->prepare('INSERT INTO cart_items(user_id,product_id,quantity) VALUES(?,?,?) ON DUPLICATE KEY UPDATE quantity=VALUES(quantity)')->execute([$u['id'],$id,$qty]);}
 out(200,['ok'=>true]);
}
if($action==='wishlist_toggle'){$id=(string)($_POST['id']??'');$s=$pdo->prepare('SELECT 1 FROM wishlist_items WHERE user_id=? AND product_id=?');$s->execute([$u['id'],$id]);if($s->fetch()){$pdo->prepare('DELETE FROM wishlist_items WHERE user_id=? AND product_id=?')->execute([$u['id'],$id]);$saved=false;}else{$pdo->prepare('INSERT IGNORE INTO wishlist_items(user_id,product_id) VALUES(?,?)')->execute([$u['id'],$id]);$saved=true;}out(200,['saved'=>$saved]);}
if($action==='profile_extra'){$pdo->prepare('INSERT INTO user_profiles(user_id,phone,address,city,region,zip_code) VALUES(?,?,?,?,?,?) ON DUPLICATE KEY UPDATE phone=VALUES(phone),address=VALUES(address),city=VALUES(city),region=VALUES(region),zip_code=VALUES(zip_code)')->execute([$u['id'],$_POST['phone']??'',$_POST['address']??'',$_POST['city']??'',$_POST['region']??'',$_POST['zip']??'']);out(200,['ok'=>true]);}
if($action==='contact'){$name=trim($_POST['name']??'');$email=trim($_POST['email']??'');$topic=trim($_POST['topic']??'');$message=trim($_POST['message']??'');if($name===''||!filter_var($email,FILTER_VALIDATE_EMAIL)||$message==='')out(422,['error'=>'Please complete all contact fields.']);$pdo->prepare('INSERT INTO contact_messages(user_id,name,email,topic,message) VALUES(?,?,?,?,?)')->execute([$u['id']??null,$name,$email,$topic,$message]);out(200,['ok'=>true]);}
if($action==='checkout'){
 $name=trim($_POST['name']??'');$email=trim($_POST['email']??'');$address=trim($_POST['address']??'');$city=trim($_POST['city']??'');$zip=trim($_POST['zip']??'');if($name===''||!filter_var($email,FILTER_VALIDATE_EMAIL)||$address===''||$city===''||$zip==='')out(422,['error'=>'Complete the shipping details.']);
 $s=$pdo->prepare('SELECT c.product_id,c.quantity,p.price,p.name FROM cart_items c JOIN products p ON p.id=c.product_id WHERE c.user_id=? AND p.active=1');$s->execute([$u['id']]);$items=$s->fetchAll();if(!$items)out(400,['error'=>'Your cart is empty.']);$subtotal=0;foreach($items as $it)$subtotal+=(float)$it['price']*(int)$it['quantity'];$shipping=$subtotal>=150?0:18;$tax=round($subtotal*.08);$total=$subtotal+$shipping+$tax;
 $pdo->prepare('INSERT INTO user_profiles(user_id,address,city,zip_code) VALUES(?,?,?,?) ON DUPLICATE KEY UPDATE address=VALUES(address),city=VALUES(city),zip_code=VALUES(zip_code)')->execute([$u['id'],$address,$city,$zip]);
 $pdo->beginTransaction();try{$number='LK-'.strtoupper(bin2hex(random_bytes(4)));$pdo->prepare('INSERT INTO orders(user_id,order_number,status,subtotal,shipping,tax,total,shipping_name,shipping_email,shipping_address,shipping_city,shipping_zip) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)')->execute([$u['id'],$number,'Processing',$subtotal,$shipping,$tax,$total,$name,$email,$address,$city,$zip]);$oid=(int)$pdo->lastInsertId();$ins=$pdo->prepare('INSERT INTO order_items(order_id,product_id,quantity,unit_price) VALUES(?,?,?,?)');foreach($items as $it)$ins->execute([$oid,$it['product_id'],$it['quantity'],$it['price']]);$pdo->prepare('DELETE FROM cart_items WHERE user_id=?')->execute([$u['id']]);$pdo->commit();out(200,['order_id'=>$number]);}catch(Throwable $e){$pdo->rollBack();out(500,['error'=>'Could not place order. Please try again.']);}
}
out(400,['error'=>'Unknown action']);
