def drag_structure(page, rotor, touch=False):
    x,y=page.evaluate("""async rotor=>{
      const {camera,scene}=await import('./js/scene.js')
      const {Box3,Vector3}=await import('three')
      const target=scene.getObjectByName(rotor?'Windmill rotor':'Windmill tower')
      const pos=new Box3().setFromObject(target).getCenter(new Vector3()).project(camera)
      return [(pos.x+1)*innerWidth/2,(1-pos.y)*innerHeight/2]
    }""",rotor)
    if touch:
        session=page.context.new_cdp_session(page)
        for kind,points in [('touchStart',[dict(x=x-105,y=y)]),('touchMove',[dict(x=x-55,y=y)]),('touchMove',[dict(x=x,y=y)]),('touchEnd',[])]:
            session.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=points))
        session.detach()
    else:
        page.mouse.move(x-125,y)
        page.mouse.down()
        page.mouse.move(x,y,steps=3)
        page.mouse.up()
