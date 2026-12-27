def drag_structure(page, rotor, touch=False):
    x,y=page.evaluate("""async rotor=>{
      const {camera,scene}=await import('./js/scene.js')
      const {Box3,Vector3}=await import('three')
      const target=scene.getObjectByName(rotor?'Windmill rotor':'Windmill tower')
      const pos=rotor?target.position.clone():new Box3().setFromObject(target).getCenter(new Vector3())
      if(!rotor)pos.y=0
      pos.project(camera)
      return [(pos.x+1)*innerWidth/2,(1-pos.y)*innerHeight/2]
    }""",rotor)
    if touch:
        session=page.context.new_cdp_session(page)
        for kind,points in [('touchStart',[dict(x=x-105,y=y)]),('touchMove',[dict(x=x-55,y=y)]),('touchMove',[dict(x=x,y=y)]),('touchEnd',[])]:
            session.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=points))
        session.detach()
    else:
        # A missed drop must leave a movable assembly on the same stage.
        page.mouse.move(x-125,y)
        page.mouse.down()
        page.mouse.move(x-95,y+15,steps=2)
        page.mouse.up()
        xyz=page.evaluate("""async()=>{
          const {scene}=await import('./js/scene.js')
          return scene.getObjectByName('Assembly preview').position.toArray()
        }""")
        if not rotor:
            assert xyz[1]==.24 and xyz[0]%1==0 and xyz[2]%1==0
        else:
            assert xyz[1]>=11
        page.mouse.move(x-125,y)
        page.mouse.down()
        page.mouse.move(x,y,steps=3)
        page.mouse.up()
